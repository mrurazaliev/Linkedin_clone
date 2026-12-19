import { pool, setupDb } from './db.js';
import { seedPassword } from './seed-data.js';

try {
  const password = seedPassword();
  await setupDb({ reset: true });
  console.log(`Done. Password for every user: ${process.env.NODE_ENV === 'production' ? '(SEED_PASSWORD from .env)' : password}`);
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
