import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// server/data/, next to src/ (works from any folder you start node in)
const DATA_DIR = join(import.meta.dirname, '..', 'data');

export const FILES = ['users', 'posts', 'comments', 'connections', 'jobs', 'applications', 'messages', 'notifications'];

function filePath(name) {
  if (!FILES.includes(name)) throw new Error(`Unknown data file "${name}"`);
  return join(DATA_DIR, `${name}.json`);
}

// all rows of one file, e.g. readData('posts'). Read fresh on every call: another request may have changed it
export function readData(name) {
  const path = filePath(name);
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, 'utf8'));
}

// replace the whole file. Write a temp file first and rename it, so a crash never leaves half a JSON file
export function writeData(name, rows) {
  mkdirSync(DATA_DIR, { recursive: true });
  const path = filePath(name);
  writeFileSync(`${path}.tmp`, JSON.stringify(rows, null, 2));
  renameSync(`${path}.tmp`, path);
}

// next free id: biggest id + 1 (ids are numbers, like in cinema-tickets)
export function nextId(rows) {
  return rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
}

// true when the two users have an accepted connection, whoever sent it (messaging uses this)
export function areConnected(a, b) {
  return readData('connections').some((c) => c.status === 'accepted'
    && ((c.senderId === a && c.receiverId === b) || (c.senderId === b && c.receiverId === a)));
}

// fill data/ from the seed on the first start: only files that don't exist yet, so your data is never overwritten
export async function setupData() {
  const missing = FILES.filter((name) => !existsSync(filePath(name)));
  if (!missing.length) return;
  const { seedData } = await import('./seed-data.js');
  const data = seedData();
  for (const name of missing) writeData(name, data[name] ?? []);
  console.log(`Filled data/ with sample data: ${missing.join(', ')}`);
}
