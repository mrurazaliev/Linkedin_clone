// npm run seed: rewrites every data/*.json with the sample data (your changes in data/ are lost)
import { FILES, writeData } from './db.js';
import { seedData } from './seed-data.js';

const data = seedData();
for (const name of FILES) writeData(name, data[name] ?? []);

console.log(`Seeded: ${data.users.length} users, ${data.posts.length} posts, ${data.jobs.length} jobs. Password for every user: password123`);
