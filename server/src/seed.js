// npm run seed: drops every table, creates them again and fills them with the sample data
import { pool, setupDb } from './db.js';

try {
  await setupDb({ reset: true });
  console.log('Done. Password for every user: password123');
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
