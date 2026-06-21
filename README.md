# Ops Playbook Hub

A collaborative **runbook manager** with **full revision history**.

Teams keep their "how we do things" guides in one place — restart the server, what
to do when the site is down, deploy checklists — and every edit is saved as a new
version so you can always see **what changed, when, and by whom**.

This is the companion app for an **AWS cloud tutorial series** (deploy a scalable
web app on EC2 behind an Application Load Balancer with Auto Scaling). The app is
intentionally simple so the focus stays on the cloud concepts — but it's a genuinely
useful tool on its own.

---

## Features

- **Runbooks** — create, edit, and read step-by-step guides (Markdown supported)
- **Full version history** — every save creates a new version; nothing is lost
- **Compare versions** — see a line-by-line diff between any version and the one before it
- **Activity feed** — who created or updated what, at a glance
- **Health endpoint** — `/api/health` for load balancer health checks
- **Zero-config storage** — runs with no database; add MongoDB when you're ready

---

## Storage: works with or without a database

This is the part that keeps the barrier to entry low:

| You have...                 | What happens                                              |
| --------------------------- | -------------------------------------------------------- |
| **Nothing set up**          | App uses a local file store at `./.data/db.json`. Just run it. |
| **A `MONGODB_URI` env var** | App automatically uses MongoDB (e.g. MongoDB Atlas).     |

You don't change any code — the app picks the backend based on whether
`MONGODB_URI` is set. See [`src/lib/db.ts`](src/lib/db.ts).

> The local file store saves data on the local disk, so it is **not shared**
> between multiple servers. The moment you scale out behind a load balancer
> (the goal of the tutorial), switch to MongoDB Atlas so every instance reads
> and writes the same data.

---

## Quick start (no database needed)

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It comes pre-seeded with a few example runbooks.

### Using MongoDB Atlas (optional)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Copy your connection string.
3. Create a `.env.local` file:

```bash
cp .env.example .env.local
```

4. Paste your string into `.env.local`:

```
MONGODB_URI="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB=ops_playbook_hub
```

5. Restart the app. The footer badge will switch from **local file** to **MongoDB**.

---

## Project structure

```
src/
  app/
    page.tsx                     # Home: runbook list + activity feed
    runbooks/new/page.tsx        # Create a runbook
    runbooks/[id]/page.tsx       # View runbook + version history
    runbooks/[id]/edit/page.tsx  # Edit (saves a new version)
    runbooks/[id]/compare/page.tsx  # Diff a version against the previous one
    api/
      health/route.ts            # GET  /api/health     (for the load balancer)
      activity/route.ts          # GET  /api/activity
      runbooks/route.ts          # GET/POST  /api/runbooks
      runbooks/[id]/route.ts     # GET/PUT/DELETE  /api/runbooks/:id
      runbooks/[id]/revisions/route.ts  # GET revision history
  components/
    RunbookForm.tsx              # Create/edit form (client component)
    DeleteRunbookButton.tsx
  lib/
    db.ts                        # Chooses MongoDB vs local file store
    types.ts                     # Shared types + DataStore interface
    adapters/
      mongoStore.ts              # MongoDB backend
      fileStore.ts               # Zero-config local file backend
    markdown.ts                  # Tiny Markdown renderer (no deps)
    diff.ts                      # Line diff for version comparison
    seed.ts                      # Sample runbooks for first run
```

---

## Scripts

```bash
npm run dev     # start in development
npm run build   # production build
npm run start   # run the production build (used on the server)
npm run lint    # lint
```

---

## Deploying on AWS (the tutorial)

This app maps cleanly onto **Project 1: Scalable Web App with Auto Scaling & ALB**.

High-level architecture:

```
                Internet
                    |
        Application Load Balancer (ALB)
            health check: /api/health
                    |
        ┌───────────┴───────────┐
        ▼                       ▼
     EC2 #1                  EC2 #2     ← Auto Scaling Group (Amazon Linux 2)
        \                       /
         └─────────┬───────────┘
                   ▼
            MongoDB Atlas            ← shared data across all instances
```

### Run it on a single EC2 instance (Amazon Linux 2)

```bash
# install Node 18+
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs git

# get the code
git clone https://github.com/<you>/ops-playbook-hub.git
cd ops-playbook-hub

# configure the database (recommended once you scale out)
echo 'MONGODB_URI="<your atlas string>"' > .env.local

# build and run
npm install
npm run build
npm run start   # serves on port 3000
```

### Tutorial milestones this app supports

1. **Single EC2** — deploy the app on Amazon Linux 2, open port via security group
2. **ALB** — put a load balancer in front, target group health check = `/api/health`
3. **Auto Scaling Group** — run 2+ instances; simulate load to trigger scaling
4. **Shared state** — switch from local file store to MongoDB Atlas so all
   instances share data (great teaching moment about stateless servers)
5. **IAM** — give instances a role for CloudWatch logs
6. **Change tracking** — the app's version history mirrors the Git/deploy
   discipline you teach in the series

### Notes for load balancer + Auto Scaling

- Health check path: **`/api/health`** (returns HTTP 200 when healthy)
- The app is **stateless** when backed by MongoDB — any instance can serve any
  request, which is exactly what Auto Scaling needs.
- Default port is **3000** (set the target group / security group accordingly).

---

## License

MIT — use it freely in your tutorial and beyond.
