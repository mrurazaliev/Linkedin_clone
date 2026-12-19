import express from 'express';
import cors from 'cors';
import { setupDb } from './db.js';
import { errorHandler } from './http.js';
import { checkJwtConfig } from './auth.js';
import { auth } from './routes/auth.js';
import { users } from './routes/users.js';
import { connections } from './routes/connections.js';
import { jobs } from './routes/jobs.js';
import { posts } from './routes/posts.js';
import { notifications } from './routes/notifications.js';
import { conversations } from './routes/conversations.js';
import { follows } from './routes/follows.js';

const port = Number(process.env.PORT ?? 4000);
// one or more site addresses, comma separated: "https://linkedin.vercel.app,http://localhost:3000"
const webOrigins = (process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',').map((o) => o.trim().replace(/\/$/, ''));

const app = express();
app.use(cors({ origin: webOrigins }));
// 5 MB, not the default 100 KB: a post can carry a picture uploaded from the computer
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/connections', connections);
app.use('/api/jobs', jobs);
app.use('/api/posts', posts);
app.use('/api/notifications', notifications);
app.use('/api/conversations', conversations);
app.use('/api/follows', follows);

app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

try {
  checkJwtConfig();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

// create the tables (and sample data in an empty database) before taking requests
try {
  await setupDb();
} catch (error) {
  console.error(`Can't use PostgreSQL (${error.message}).`);
  console.error('Check that PostgreSQL is running and DATABASE_URL in server/.env is right. See README.md.');
  process.exit(1);
}

app.listen(port, () => console.log(`API on http://localhost:${port}`));
