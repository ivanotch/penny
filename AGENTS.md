# Penny — Project Context & Agent Rules

## Goal
Build **Penny**, a lean offline-first AI notes Progressive Web App (PWA), strictly as a vehicle to learn and showcase **DevOps** skills (Docker, Linux, Nginx/HTTPS, Terraform, AWS, GitHub Actions, Prometheus/Grafana).

## Developer Background
- Comfortable with: TypeScript, Next.js, Tailwind CSS, Python, FastAPI, PostgreSQL, Prisma, Git.
- New to (the learning focus): Docker, Nginx, Let's Encrypt, Terraform, AWS EC2/IAM/VPC, GitHub Actions CI/CD, Trivy, Prometheus/Grafana.

## Monorepo Layout
- `frontend/` — Next.js (App Router, TypeScript, Tailwind) PWA (`public/manifest.json`, `public/sw.js`, `src/lib/db.ts` for IndexedDB)
- `backend/` — FastAPI + PostgreSQL + 1 lightweight LLM API endpoint + `pytest` tests
- `infra/nginx/` — Reverse proxy (`/` -> frontend, `/api` -> backend) + HTTPS
- `infra/terraform/` — AWS Free Tier EC2 + Security Group + `user_data.sh`
- `infra/monitoring/` — Prometheus + Grafana configs
- `.github/workflows/` — `ci.yml` (PR checks) and `deploy.yml` (build, Trivy scan, EC2 deploy)
- `docs/` — Architecture diagram & documentation

## Current Status
- [x] Step 1: Monorepo created on GitHub with root `.gitignore`
- [x] Step 2 (Current): Lean Notes CRUD + Web App Manifest + Service Worker + IndexedDB on branch `feat/frontend-notes-pwa`
- [ ] Steps 3–16: FastAPI + AI + pytest -> Docker/Compose/Nginx -> AWS/Terraform/HTTPS -> GitHub Actions -> Prometheus/Grafana -> README

## How to Help Me (Important)
- Prioritize learning over speed: explain *why* each command, Dockerfile instruction, or Terraform block is written the way it is before applying big changes.
- Keep the frontend and AI features lean (roughly 80% DevOps focus, 20% app code). Avoid adding auth, rich-text editors, tags, or complex UI libraries unless asked.
- Work on feature branches—never commit or push straight to `main`.
- Never hardcode or commit `.env` values, API keys, `*.pem`, or `*.tfstate`.
- Ask before running destructive shell commands, installing heavy packages, or running `terraform apply` / `terraform destroy`.
