import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { db } from '../db.js';
import { ah, HttpError } from '../lib/http.js';
import { maskHeaders } from '../lib/mask.js';
import { agentInput } from '../lib/schemas.js';

export const agentsRouter = Router();

const present = <T extends { headers: unknown }>(a: T) => ({ ...a, headers: maskHeaders(a.headers as Record<string, string>) });

agentsRouter.get('/', ah(async (_req, res) => {
  const agents = await db.agentConnection.findMany({
    orderBy: { createdAt: 'desc' },
    include: { project: { select: { id: true, name: true } }, _count: { select: { tests: true } } },
  });
  res.json(agents.map(present));
}));

agentsRouter.post('/', ah(async (req, res) => {
  const data = agentInput.parse(req.body);
  if (!(await db.project.findUnique({ where: { id: data.projectId } }))) throw new HttpError(400, 'Project not found');
  const agent = await db.agentConnection.create({ data: { ...data, headers: data.headers as Prisma.InputJsonValue } });
  res.status(201).json(present(agent));
}));

agentsRouter.delete('/:id', ah(async (req, res) => {
  await db.agentConnection.delete({ where: { id: req.params.id } }); // cascades to its tests and runs
  res.status(204).end();
}));
