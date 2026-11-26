import { Router } from 'express';
import { db } from '../db.js';
import { ah } from '../lib/http.js';
import { projectInput } from '../lib/schemas.js';

export const dashboardRouter = Router();

/** First-run convenience: guarantee at least one project exists so agents/tests can be created immediately. */
async function ensureDefaultProject() {
  if ((await db.project.count()) === 0) await db.project.create({ data: { name: 'My first project' } });
}

dashboardRouter.get('/projects', ah(async (_req, res) => {
  await ensureDefaultProject();
  res.json(await db.project.findMany({ orderBy: { createdAt: 'asc' }, select: { id: true, name: true } }));
}));

dashboardRouter.post('/projects', ah(async (req, res) => {
  const { name } = projectInput.parse(req.body);
  res.status(201).json(await db.project.create({ data: { name } }));
}));

// "Passing"/"failing" reflect each test's most recent run.
dashboardRouter.get('/dashboard', ah(async (_req, res) => {
  await ensureDefaultProject();
  const [projects, tests, recentRuns] = await Promise.all([
    db.project.findMany({ orderBy: { createdAt: 'asc' }, include: { _count: { select: { agents: true, tests: true } } } }),
    db.testCase.findMany({
      select: { projectId: true, runs: { orderBy: { startedAt: 'desc' }, take: 1, select: { status: true } } },
    }),
    db.testRun.findMany({
      orderBy: { startedAt: 'desc' },
      take: 10,
      select: { id: true, status: true, startedAt: true, durationMs: true, summary: true, errorMessage: true,
        test: { select: { id: true, name: true, agent: { select: { name: true } } } } },
    }),
  ]);

  const byProject = new Map<string, { passing: number; failing: number }>();
  const totals = { tests: tests.length, passing: 0, failing: 0, notRun: 0 };
  for (const t of tests) {
    const s = t.runs[0]?.status;
    const p = byProject.get(t.projectId) ?? { passing: 0, failing: 0 };
    if (s === 'PASSED') { totals.passing++; p.passing++; }
    else if (s === 'FAILED' || s === 'ERROR') { totals.failing++; p.failing++; }
    else totals.notRun++;
    byProject.set(t.projectId, p);
  }
  const agentCount = projects.reduce((n, p) => n + p._count.agents, 0);

  res.json({
    totals: { ...totals, agents: agentCount },
    projects: projects.map((p) => ({
      id: p.id, name: p.name, agents: p._count.agents, tests: p._count.tests,
      passing: byProject.get(p.id)?.passing ?? 0, failing: byProject.get(p.id)?.failing ?? 0,
    })),
    recentRuns,
  });
}));
