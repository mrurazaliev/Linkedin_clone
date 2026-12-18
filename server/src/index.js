import express from 'express';
import cors from 'cors';
import { setupData } from './db.js';
import { errorHandler } from './http.js';
import { checkJwtConfig } from './auth.js';
import { auth } from './routes/auth.js';
import { users } from './routes/users.js';
import { connections } from './routes/connections.js';
import { jobs } from './routes/jobs.js';

const port = Number(process.env.PORT ?? 4000);
// one or more site addresses, comma separated: "https://linkedin.vercel.app,http://localhost:3000"
const webOrigins = (process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',').map((o) => o.trim().replace(/\/$/, ''));

const app = express();
app.use(cors({ origin: webOrigins }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/connections', connections);
app.use('/api/jobs', jobs);

app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

try {
  checkJwtConfig();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

// fill data/ from the seed on the first start, before taking requests
await setupData();

app.listen(port, () => console.log(`API on http://localhost:${port}`));
