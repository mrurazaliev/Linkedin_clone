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
  skills        text[] NOT NULL DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now()
);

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

CREATE TABLE IF NOT EXISTS post_likes (
  post_id integer NOT NULL REFERENCES posts ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  type    text NOT NULL DEFAULT 'like' CHECK (type IN ('like', 'celebrate', 'support', 'love', 'insightful', 'funny')),
  PRIMARY KEY (post_id, user_id)
);
ALTER TABLE post_likes ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'like';

ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_titles text[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_locations text[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS open_to_remote boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS comments (
  id         serial PRIMARY KEY,
  post_id    integer NOT NULL REFERENCES posts ON DELETE CASCADE,
  author_id  integer NOT NULL REFERENCES users ON DELETE CASCADE,
  text       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, created_at);

CREATE TABLE IF NOT EXISTS connections (
  id          serial PRIMARY KEY,
  sender_id   integer NOT NULL REFERENCES users ON DELETE CASCADE,
  receiver_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (sender_id <> receiver_id)
);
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
  user_id      integer NOT NULL REFERENCES users ON DELETE CASCADE,
  type         text NOT NULL CHECK (type IN ('like', 'comment', 'request', 'accepted')),
  from_user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  post_id      integer REFERENCES posts ON DELETE CASCADE,
  read         boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user ON notifications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         serial PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE posts ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'anyone';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS comments_setting text NOT NULL DEFAULT 'anyone';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS repost_of integer REFERENCES posts ON DELETE CASCADE;

ALTER TABLE comments ADD COLUMN IF NOT EXISTS parent_id integer REFERENCES comments ON DELETE CASCADE;

CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id integer NOT NULL REFERENCES comments ON DELETE CASCADE,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (comment_id, user_id)
);

CREATE TABLE IF NOT EXISTS follows (
  follower_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  followee_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id),
  CHECK (follower_id <> followee_id)
);

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS employment_type text NOT NULL DEFAULT 'full-time';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS level text NOT NULL DEFAULT 'entry';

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

CREATE TABLE IF NOT EXISTS starred_chats (
  user_id  integer NOT NULL REFERENCES users ON DELETE CASCADE,
  other_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  PRIMARY KEY (user_id, other_id)
);

ALTER TABLE messages ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS languages (
  id      serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
  name    text NOT NULL,
  level   text NOT NULL
);

ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_title text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_starts_at timestamptz;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS event_place text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS job_id integer REFERENCES jobs ON DELETE SET NULL;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_question text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS poll_ends_at timestamptz;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS document_url text NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS document_name text NOT NULL DEFAULT '';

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

ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_url text NOT NULL DEFAULT '';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_name text NOT NULL DEFAULT '';

ALTER TABLE applications ALTER COLUMN cv_url SET DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_url text NOT NULL DEFAULT '';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_name text NOT NULL DEFAULT '';
