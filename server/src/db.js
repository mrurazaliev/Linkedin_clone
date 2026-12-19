import pg from 'pg';
import { readFile } from 'node:fs/promises';
import { seedData } from './seed-data.js';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/linkedin',
});

// q(sql, params) -> rows. Pass a client as the 3rd argument inside a transaction.
export async function q(sql, params = [], db = pool) {
  return (await db.query(sql, params)).rows;
}

// the first row, or null
export async function one(sql, params = [], db = pool) {
  return (await q(sql, params, db))[0] ?? null;
}

// runs work(client) in BEGIN ... COMMIT, rolls back on any error
export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// true when the two users have an accepted connection, whoever sent it (messaging uses this)
export async function areConnected(a, b) {
  const row = await one(
    `SELECT 1 FROM connections WHERE status = 'accepted'
       AND ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1))`,
    [a, b],
  );
  return Boolean(row);
}

const TABLES = 'poll_votes, poll_options, languages, starred_chats, job_views, saved_jobs, follows, comment_likes, refresh_tokens, notifications, messages, applications, jobs, connections, comments, post_likes, posts, education, experience, users';

const isProduction = process.env.NODE_ENV === 'production';

// Creates missing tables; fills them with the sample data when the database is empty.
// reset: true drops everything first (npm run seed).
// On the real site (NODE_ENV=production) an empty database stays empty: the sample users all share one
// password, and anyone who read the README could log in as them. `npm run seed` still fills it on purpose.
export async function setupDb({ reset = false } = {}) {
  if (reset) await pool.query(`DROP TABLE IF EXISTS ${TABLES} CASCADE`);
  await pool.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  const { count } = await one('SELECT count(*)::int AS count FROM users');
  if (count === 0 && (reset || !isProduction)) await seed();
}

async function seed() {
  const data = seedData();
  await transaction(async (db) => {
    for (const u of data.users) {
      await q(
        `INSERT INTO users (id, first_name, last_name, email, password_hash, headline, location, about, avatar_url, cover_url, skills, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [u.id, u.firstName, u.lastName, u.email, u.passwordHash, u.headline, u.location, u.about, u.avatarUrl, u.coverUrl, u.skills, u.createdAt],
        db,
      );
      for (const e of u.experience) {
        await q('INSERT INTO experience (user_id, title, company, from_month, to_month, description) VALUES ($1, $2, $3, $4, $5, $6)',
          [u.id, e.title, e.company, e.from, e.to, e.description], db);
      }
      for (const e of u.education) {
        await q('INSERT INTO education (user_id, school, field, from_year, to_year) VALUES ($1, $2, $3, $4, $5)',
          [u.id, e.school, e.field, e.from, e.to], db);
      }
    }
    for (const p of data.posts) {
      await q('INSERT INTO posts (id, author_id, text, image_url, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6)',
        [p.id, p.authorId, p.text, p.imageUrl, p.createdAt, p.updatedAt], db);
      // a like is a user id, or [userId, 'celebrate'] for another reaction
      for (const like of p.likes) {
        const [userId, type] = Array.isArray(like) ? like : [like, 'like'];
        await q('INSERT INTO post_likes (post_id, user_id, type) VALUES ($1, $2, $3)', [p.id, userId, type], db);
      }
    }
    for (const u of data.users) {
      for (const [name, level] of u.languages ?? []) {
        await q('INSERT INTO languages (user_id, name, level) VALUES ($1, $2, $3)', [u.id, name, level], db);
      }
    }
    for (const c of data.comments) {
      await q('INSERT INTO comments (id, post_id, author_id, text, created_at) VALUES ($1, $2, $3, $4, $5)',
        [c.id, c.postId, c.authorId, c.text, c.createdAt], db);
    }
    for (const c of data.connections) {
      await q('INSERT INTO connections (id, sender_id, receiver_id, status, created_at) VALUES ($1, $2, $3, $4, $5)',
        [c.id, c.senderId, c.receiverId, c.status, c.createdAt], db);
    }
    for (const j of data.jobs) {
      await q('INSERT INTO jobs (id, title, company, location, type, employment_type, level, description, requirements, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
        [j.id, j.title, j.company, j.location, j.type, j.employmentType, j.level, j.description, j.requirements, j.createdAt], db);
    }
    // other people's applications, so a job can say "16 people clicked apply"
    for (const a of data.applications) {
      await q("INSERT INTO applications (job_id, user_id, cover_letter, cv_url) VALUES ($1, $2, 'Sample application', 'https://example.com/cv.pdf')",
        [a.jobId, a.userId], db);
    }
    for (const m of data.messages) {
      await q('INSERT INTO messages (id, sender_id, receiver_id, text, read, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
        [m.id, m.senderId, m.receiverId, m.text, m.read, m.createdAt], db);
    }
    for (const n of data.notifications) {
      await q('INSERT INTO notifications (id, user_id, type, from_user_id, post_id, read, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [n.id, n.userId, n.type, n.fromUserId, n.postId ?? null, n.read, n.createdAt], db);
    }
    // The rows above were inserted with their own ids (1, 2, 3...), so Postgres's id counters are still at 1.
    // Move each counter to the biggest id, or the next INSERT would try id 1 again and fail.
    await q("SELECT setval('users_id_seq', (SELECT max(id) FROM users))", [], db);
    await q("SELECT setval('posts_id_seq', (SELECT max(id) FROM posts))", [], db);
    await q("SELECT setval('comments_id_seq', (SELECT max(id) FROM comments))", [], db);
    await q("SELECT setval('connections_id_seq', (SELECT max(id) FROM connections))", [], db);
    await q("SELECT setval('jobs_id_seq', (SELECT max(id) FROM jobs))", [], db);
    await q("SELECT setval('messages_id_seq', (SELECT max(id) FROM messages))", [], db);
    await q("SELECT setval('notifications_id_seq', (SELECT max(id) FROM notifications))", [], db);
  });
  console.log('Filled the database with sample data');
}
