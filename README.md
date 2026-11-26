# VERIQ — Agent Playground

Test whether your AI agents complete tasks correctly. Connect an existing agent over HTTP, define a task and expected outcome, run it, and inspect exactly what happened.

## Run locally

Requires Node 20+ and Docker (or any PostgreSQL 14+).

```bash
npm install
cp server/.env.example server/.env
npm run db:up                      # Postgres via docker compose
npm run db:migrate -- --name init  # creates the schema (run once)
npm run seed                       # optional: clearly-labelled demo data
npm run dev                        # API :3001, web :5173
```

Open http://localhost:5173. With demo data loaded, run the three `[Demo]` tests: two pass, one fails on purpose.

## How it works

- **Agent connection**: URL, method, headers, a JSON body template containing `{{task}}`, a timeout, an *output path* (dot path to the final answer, `$` for plain text) and an optional *tool-calls path*. Tool calls may be flat (`{name, arguments, result}`) or OpenAI-style (`{function:{name, arguments}}`).
- **Evaluation** is deterministic. The expected outcome must appear in the response (case-insensitive), plus optional criteria: contains, not contains, equals, regex, tool called, tool not called, max duration. Every check reports why it passed or failed.
- **Run statuses**: `PASSED`, `FAILED` (a check failed), `ERROR` (timeout, network, non-2xx, bad mapping, blocked URL). Errors keep the raw response for debugging.
- **History**: every run is stored; re-run from the test or run page; compare any two runs, or a run with its predecessor.

## Safety notes

- The server only makes outbound HTTP requests; no user code is executed. Redirects are not followed; responses are size-capped.
- Header values that look like credentials are masked in API responses and never stored in run snapshots. They are stored in plaintext in the database (encrypt at rest or move to a secrets manager before hosting for others).
- Set `BLOCK_PRIVATE_HOSTS=true` and `ENABLE_DEMO_AGENT=false` for any hosted deployment. DNS is resolved before the request, so also restrict egress at the network layer.
- There is no authentication yet; do not expose the API publicly.

## Layout

```
server/  Express + Prisma (routes/, services/runner.ts, services/evaluator.ts, lib/)
web/     React + Vite + Tailwind (pages/, components/)
```

## Known limitations (MVP)

- Runs execute inside the request (bounded by the agent timeout); no queue. A crash mid-run can leave a `RUNNING` row.
- No auth/multi-tenancy, no agent editing (delete and recreate), no scheduled runs.
- User-supplied regexes are length- and input-bounded but not sandboxed.
