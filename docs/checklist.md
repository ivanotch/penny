# Penny PWA + DevOps Build Checklist

**Progress:** 1 / 16 complete  
**Stack:** Next.js (TypeScript, Tailwind CSS) PWA · FastAPI · PostgreSQL · Nginx · Docker · Terraform · AWS · GitHub Actions · Prometheus & Grafana  
**Focus:** ~80% DevOps & infrastructure, ~20% lean app & AI features  

---

## Phase 1: Lean App & AI

- [x] **1. Set up a monorepo in GitHub (`frontend/` + `backend/`)**
  - Use feature branches and pull requests from day one
- [x] **2. Build core notes CRUD and PWA offline support in Next.js**
  - Add a Web App Manifest, Service Worker, and IndexedDB for offline storage
- [x] **3. Build FastAPI backend with PostgreSQL and 1 AI endpoint**
  - Add a `/health` endpoint and an AI route (e.g., `/summarize` or `/ask`) using an LLM API
- [x] **4. Write basic automated tests**
  - At least 2–3 `pytest` tests for FastAPI so your CI pipeline has real checks to run

## Phase 2: Containerization (Docker)

- [x] **5. Write multi-stage Dockerfiles for Next.js and FastAPI**
  - Use slim/alpine base images and `.dockerignore` to keep images small
- [x] **6. Orchestrate the full stack locally with `docker-compose.yml`**
  - Run Frontend, Backend, and PostgreSQL with a persistent Docker volume
- [x] **7. Add an Nginx reverse proxy container**
  - Route `/` to Next.js and `/api` to FastAPI on a single port

## Phase 3: Cloud & IaC (AWS + Terraform)

- [x] **8. Configure AWS Free Tier safety guardrails**
  - Set up an IAM user for Terraform and a $1 AWS Budget billing alert
- [x] **9. Provision an Ubuntu EC2 instance and Security Group with Terraform**
  - Open ports `80`/`443` to the web and port `22` (SSH) to your IP only
- [ ] **10. Automate server bootstrap with a Linux `user_data` Bash script**
  - Auto-install Docker and Docker Compose on first boot without manual SSH setup
- [ ] **11. Enable HTTPS with a free domain (e.g., DuckDNS) and Let's Encrypt**
  - Required for PWA Service Workers to install and run offline

## Phase 4: CI/CD Automation (GitHub Actions)

- [ ] **12. Create a GitHub Actions CI workflow on pull requests**
  - Run linters, `pytest`, and Next.js build checks automatically
- [ ] **13. Automate Docker builds, Trivy security scans, and registry pushes**
  - Tag images with the Git commit SHA and push to Docker Hub or GHCR
- [ ] **14. Automate deployment (CD) to AWS EC2 on merge to `main`**
  - Use GitHub Secrets for SSH keys and LLM API keys; pull and restart containers

## Phase 5: Observability & Portfolio Polish

- [ ] **15. Add Prometheus and Grafana for system and AI monitoring**
  - Track CPU/RAM, API latency, error rates, and LLM token usage
- [ ] **16. Write a recruiter-ready `README.md`**
  - Include an architecture diagram, live demo URL, and a "Challenges & Fixes" log

---

## Working Rules

- Work on feature branches and merge into `main` through Pull Requests.
- Keep secrets (`.env`, API keys, `*.pem`, `*.tfstate`) out of Git history.
- Update checkboxes and the progress count as each Pull Request is merged.
- Run `terraform destroy` when you are not actively demoing the cloud deployment to avoid unexpected AWS charges.
