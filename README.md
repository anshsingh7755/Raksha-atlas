# Raksha Atlas

**Current project handoff:** [README-HANDOFF.md](README-HANDOFF.md)  
**Phase roadmap and acceptance criteria:** [docs/roadmap/README.md](docs/roadmap/README.md)

## Start locally

1. Start Docker Desktop.
2. Open the project folder in PowerShell.
3. Run `docker compose up -d --build`.
4. Open http://localhost:8080.
5. Check services: `docker compose ps`.

Stop safely with `docker compose down`. Never use `docker compose down -v` for a normal shutdown.

## Before continuing development

Read [README-HANDOFF.md](README-HANDOFF.md) first. It records the current branch/commit, architecture, completed work, phase status, known issues, validation gaps and exact next steps. Then inspect `git status -sb` before modifying files.

The active application is currently the root React + TypeScript + Vite frontend with the Node.js API. Next.js and Spring Boot remain migration candidates until their cutover gates are passed.
