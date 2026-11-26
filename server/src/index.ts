import cors from 'cors';
import express from 'express';
import { env } from './env.js';
import { errorHandler, notFound } from './lib/http.js';
import { agentsRouter } from './routes/agents.js';
import { dashboardRouter } from './routes/dashboard.js';
import { demoRouter } from './routes/demo.js';
import { runsRouter } from './routes/runs.js';
import { testsRouter } from './routes/tests.js';

const app = express();
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', dashboardRouter);
app.use('/api/agents', agentsRouter);
app.use('/api/tests', testsRouter);
app.use('/api/runs', runsRouter);
if (env.enableDemoAgent) app.use('/demo', demoRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => console.log(`VERIQ API listening on http://localhost:${env.port}`));
