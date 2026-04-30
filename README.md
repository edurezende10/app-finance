# Finance App (Full‑Stack)

A simple personal finance manager built with **Node/Express**, **PostgreSQL**, and a **React + Vite** frontend styled with **Tailwind CSS**.

## Features
- User registration & login (JWT authentication)
- CRUD for transactions, categories, payment methods, limits, groups and investments
- Shared expenses (transaction participants)
- Automatic email/push notifications when a limit is reached (hooks stubbed)
- Responsive UI with a clean Tailwind design

## Getting Started
### Prerequisites
- Node 18+ (`npm`)
- PostgreSQL (default: `postgres:5663@localhost:5432`, DB name `finance_app`)
- (Optional) Docker Desktop if you prefer running PostgreSQL in a container

### Setup
1. **Clone the repo**
   ```bash
   git clone <repo‑url>
   cd app-finance
   ```
2. **Backend**
   ```bash
   cd backend
   npm install
   # create .env (see .env.example) – default credentials already in repo
   npm run dev   # starts API on http://localhost:5000
   ```
   The first run will also initialise the DB and insert a test user (`test@example.com` / `senha123`).
3. **Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev   # starts Vite on http://localhost:5177
   ```
   The app proxies `/api/*` requests to the backend.

### Scripts
- `npm run dev` – start dev server (backend) or Vite (frontend)
- `npm run build` – production build (frontend)
- `npm test` – Jest tests (backend)

### Deployment
- Build the frontend (`npm run build`) – the static files are output to `frontend/dist`.
- Serve the static files with any web server (e.g., Nginx) and point API calls to the backend.
- Docker Compose can be added later to spin up the PostgreSQL container and the two Node services.

---
**License** – see `LICENSE`.
