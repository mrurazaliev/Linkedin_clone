-- Tables for the LinkedIn clone in PostgreSQL. Safe to run again: it only creates what is missing.
-- Same models as the JSON files (docs/tz.md §4.2), in snake_case; the API still answers in camelCase.

CREATE TABLE IF NOT EXISTS users (
  id            serial PRIMARY KEY,
  first_name    text NOT NULL,
  last_name     text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  headline      text NOT NULL DEFAULT '',
  location      text NOT NULL DEFAULT '',
  about         text NOT NULL DEFAULT '',
  avatar_url    text NOT NULL DEFAULT '',
  cover_url     text NOT NULL DEFAULT '',
  skills        text[] NOT NULL DEFAULT '{}', -- plain tags, like the JSON array
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- experience[] of a user: "2024-09" months, to_month NULL = "Present"
CREATE TABLE IF NOT EXISTS experience (
  id          serial PRIMARY KEY,
  user_id     integer NOT NULL REFERENCES users ON DELETE CASCADE,
  title       text NOT NULL,
  company     text NOT NULL,
  from_month  text NOT NULL,
  to_month    text,
  description text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS experience_user ON experience (user_id);

-- education[] of a user: years
CREATE TABLE IF NOT EXISTS education (
  id        serial PRIMARY KEY,
  user_id   integer NOT NULL REFERENCES users ON DELETE CASCADE,
  school    text NOT NULL,
  field     text NOT NULL,
  from_year integer NOT NULL,
  to_year   integer NOT NULL CHECK (to_year >= from_year)
);
CREATE INDEX IF NOT EXISTS education_user ON education (user_id);

CREATE TABLE IF NOT EXISTS posts (
  id         serial PRIMARY KEY,
  author_id  integer NOT NULL REFERENCES users ON DELETE CASCADE,
  text       text NOT NULL,
  image_url  text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS posts_newest ON posts (created_at DESC);

-- likes[] of a post: one row per (post, user), so liking twice is impossible.
-- type = which LinkedIn reaction it is: like, celebrate, support, love, insightful, funny
CREATE TABLE IF NOT EXISTS post_likes (
  post_id integer NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  type    text NOT NULL DEFAULT 'like' CHECK (type IN ('like', 'celebrate', 'support', 'love', 'insightful', 'funny')),
  PRIMARY KEY (post_id, user_id)
);
-- databases made before reactions existed get the column too
ALTER TABLE post_likes ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'like';

-- "Open to work" (the onboarding's second step): job titles and cities I want, and whether remote is fine
ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_titles text[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_locations text[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_remote boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS comments (
  id         serial PRIMARY KEY,
  post_id    integer NOT NULL REFERENCES posts ON DELETE CASCADE, -- deleting a post deletes its comments
  author_id  integer NOT NULL REFERENCES users ON DELETE CASCADE,
  text       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, created_at);

-- one row per pair of users, whoever sent it (docs/api.md → connections.json)
CREATE TABLE IF NOT EXISTS connections (
  id          serial PRIMARY KEY,
  sender_id   integer NOT NULL REFERENCES users ON DELETE CASCADE,
  receiver_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (sender_id <> receiver_id)
);
-- one row per pair: least/greatest put the smaller id first, so (1,2) and (2,1) count as the same pair
CREATE UNIQUE INDEX IF NOT EXISTS connections_pair ON connections (least(sender_id, receiver_id), greatest(sender_id, receiver_id));

CREATE TABLE IF NOT EXISTS jobs (
  id           serial PRIMARY KEY,
  title        text NOT NULL,
  company      text NOT NULL,
  location     text NOT NULL,
  type         text NOT NULL CHECK (type IN ('remote', 'office', 'hybrid')),
  description  text NOT NULL DEFAULT '',
  requirements text[] NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- one application per job and user (ТЗ 3.6: "нельзя откликнуться дважды")
CREATE TABLE IF NOT EXISTS applications (
  id           serial PRIMARY KEY,
  job_id       integer NOT NULL REFERENCES jobs ON DELETE CASCADE,
  user_id      integer NOT NULL REFERENCES users ON DELETE CASCADE,
  cover_letter text NOT NULL,
  cv_url       text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, user_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id          serial PRIMARY KEY,
  sender_id   integer NOT NULL REFERENCES users ON DELETE CASCADE,
  receiver_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  text        text NOT NULL,
  read        boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_pair ON messages (least(sender_id, receiver_id), greatest(sender_id, receiver_id), created_at);

CREATE TABLE IF NOT EXISTS notifications (
  id           serial PRIMARY KEY,
  user_id      integer NOT NULL REFERENCES users ON DELETE CASCADE, -- who gets it
  type         text NOT NULL CHECK (type IN ('like', 'comment', 'request', 'accepted')),
  from_user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  post_id      integer REFERENCES posts ON DELETE CASCADE,          -- only for like and comment
  read         boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user ON notifications (user_id, created_at DESC);

-- one row per logged-in device (docs/tz.md → «Токены»). Only the sha256 of the refresh token is kept.
-- revoked_at is set when the token is swapped for a new one on /auth/refresh; logout deletes the row.
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         serial PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- added on 19 Dec (second LinkedIn pass). ALTER ... IF NOT EXISTS so older databases get them on start ----------

-- who sees a post ("Post to Anyone ▾"), who may comment ("Comment settings"), and the post it reposts
ALTER TABLE posts ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'anyone';         -- 'anyone' | 'connections'
ALTER TABLE posts ADD COLUMN IF NOT EXISTS comments_setting text NOT NULL DEFAULT 'anyone';   -- 'anyone' | 'connections' | 'off'
ALTER TABLE posts ADD COLUMN IF NOT EXISTS repost_of integer REFERENCES posts ON DELETE CASCADE;

-- a reply points to the comment it answers (one level, like LinkedIn)
ALTER TABLE comments ADD COLUMN IF NOT EXISTS parent_id integer REFERENCES comments ON DELETE CASCADE;

-- likes on comments: one per (comment, user)
CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id integer NOT NULL REFERENCES comments ON DELETE CASCADE,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (comment_id, user_id)
);

-- "Follow": one way, no approval (a connection needs both sides, a follow doesn't)
CREATE TABLE IF NOT EXISTS follows (
  follower_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  followee_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id),
  CHECK (follower_id <> followee_id)
);

-- ---------- added on 19 Dec (third pass: jobs and messaging like LinkedIn) ----------

-- "Full-time" pill and the Employment type / Experience level filters
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS employment_type text NOT NULL DEFAULT 'full-time'; -- 'full-time' | 'part-time' | 'contract' | 'internship'
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS level text NOT NULL DEFAULT 'entry';               -- 'internship' | 'entry' | 'associate' | 'mid-senior'

-- "Save" on a job (the Job tracker lists them) and "Viewed" on jobs I opened
CREATE TABLE IF NOT EXISTS saved_jobs (
  job_id     integer NOT NULL REFERENCES jobs ON DELETE CASCADE,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (job_id, user_id)
);
CREATE TABLE IF NOT EXISTS job_views (
  job_id  integer NOT NULL REFERENCES jobs ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (job_id, user_id)
);

-- ☆ on a chat: the "Starred" filter in Messaging. One row per (me, the other person)
CREATE TABLE IF NOT EXISTS starred_chats (
  user_id  integer NOT NULL REFERENCES users ON DELETE CASCADE,
  other_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (user_id, other_id)
);

-- a photo in a chat message (the picture icon under the message box): data:image/... like post pictures, '' for none
ALTER TABLE messages ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT '';

-- "Languages" on the profile, like LinkedIn: a language and how well (level is one of LANGUAGE_LEVELS in routes/users.js)
CREATE TABLE IF NOT EXISTS languages (
  id      serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  name    text NOT NULL,
  level   text NOT NULL
);

-- the post window's other tools: an event, a job ("Share that you're hiring"), a poll or a PDF document.
-- A post has at most one of them (or a picture), like LinkedIn
ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_title text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_starts_at timestamptz;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_place text NOT NULL DEFAULT '';     -- an address or "Online"
ALTER TABLE posts ADD COLUMN IF NOT EXISTS job_id integer REFERENCES jobs ON DELETE SET NULL;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_question text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_ends_at timestamptz;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS document_url text NOT NULL DEFAULT '';    -- data:application/pdf;base64,...
ALTER TABLE posts ADD COLUMN IF NOT EXISTS document_name text NOT NULL DEFAULT '';

-- a poll's 2 to 4 answers, and one vote per person (a new vote replaces the old one)
CREATE TABLE IF NOT EXISTS poll_options (
  id      serial PRIMARY KEY,
  post_id integer NOT NULL REFERENCES posts ON DELETE CASCADE,
  text    text NOT NULL
);
CREATE TABLE IF NOT EXISTS poll_votes (
  post_id   integer NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id   integer NOT NULL REFERENCES users ON DELETE CASCADE,
  option_id integer NOT NULL REFERENCES poll_options ON DELETE CASCADE,
  PRIMARY KEY (post_id, user_id)
);

-- a file sent in a chat (any type, about 2 MB at most), kept as a data URL with its name
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_url text NOT NULL DEFAULT '';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_name text NOT NULL DEFAULT '';

-- the job page's apply form (like a company's careers site): contacts and a resume file instead of a CV link.
-- resume_url is a data URL (pdf, doc or docx, about 2 MB at most) with its file name; cv_url stays for old rows
ALTER TABLE applications ALTER COLUMN cv_url SET DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_url text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_name text NOT NULL DEFAULT '';
