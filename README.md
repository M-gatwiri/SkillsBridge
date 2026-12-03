# SkillBridge

SkillBridge is a career development platform for students and graduates. It is designed to help learners identify skill gaps, access learning opportunities, connect with mentors, find internships and entry-level employment, submit applications, and monitor career development.

The project supports the following UN Sustainable Development Goals:

- **SDG 4 — Quality Education:** accessible skill development and learning pathways
- **SDG 8 — Decent Work and Economic Growth:** employment discovery and career readiness

## Main users

- Learners and job seekers
- Mentors
- Employers and organizations
- Administrators

## Current repository state

The repository currently has a planned full-stack structure and GitHub Actions CI configuration. Backend and frontend implementations are being developed on separate feature branches and must be reviewed and integrated into `develop` before they are considered part of the merged application.

Do not treat an existing remote feature branch as locally implemented code.

## Technology stack

The established direction is:

- React and Vite for the frontend when the setup is merged
- Node.js and Express 5 for the backend
- MongoDB and Mongoose for persistence
- JWT for authentication through Developer 2's shared infrastructure
- GitHub Actions for pull-request and branch CI

No major framework should be replaced or introduced without team approval.

## Architecture

```text
SkillBridge/
├── frontend/
│   └── src/
│       ├── assets/       # Static assets
│       ├── components/   # Reusable React components
│       ├── context/      # Shared frontend state
│       ├── pages/        # Route-level views
│       └── services/     # API integration
├── server/
│   ├── src/
│   │   ├── config/       # Database and environment configuration
│   │   ├── controllers/  # HTTP request handlers
│   │   ├── middleware/   # Authentication and authorization
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # Express route definitions
│   │   ├── services/     # Reusable business logic
│   │   └── utils/        # Shared helpers and errors
│   └── tests/            # Backend tests
├── docs/                 # Architecture and workflow documentation
└── .github/workflows/    # GitHub Actions workflows
```

## Team responsibilities

### Developer 1

Learner-facing dashboard, profiles, assessments, skill-gap analysis, learning resources, and roadmaps.

### Developer 2

Shared authentication, authorization, database connection, shared `User` model, core user/profile APIs, and shared security middleware.

### Developer 3

Employer and organization workflows, opportunities, applications, mentorship, administration, notifications, analytics, integration, testing, and deployment preparation.

Developer 3 must reuse shared infrastructure rather than creating duplicate authentication, database, user, or authorization implementations.

## Setup

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB, local or hosted
- Git

### Clone the repository

```bash
git clone git@github.com:M-gatwiri/SkillsBridge.git
cd SkillsBridge
```

### Backend setup

Backend setup work is not currently merged into `main`. After it has been integrated into the branch you are using:

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The backend default development port is `5000`.

Never commit `.env`, credentials, database passwords, JWT secrets, or API keys.

## Environment variables

Backend environment variables are established in `server/.env.example` on the backend feature branches. Actual variable names and defaults must be read from that file after integration. Do not place real secrets in documentation or source control.

The backend also supports `CLIENT_URL` for frontend CORS configuration and `PORT` for the API listener port.

## Development workflow

- `main` is stable production-ready code.
- `develop` is the integration branch.
- Create one topic branch per issue.
- Open pull requests into `develop`.
- Use pull requests before merging into `main`.
- One successfully completed issue should have one Conventional Commit.

See [`docs/branch-workflow.md`](docs/branch-workflow.md) for detailed workflow and protection requirements.

## Security conventions

- Always enforce roles and ownership on the backend.
- Never trust role or ownership values supplied by the frontend.
- Keep passwords, tokens, credentials, and private user fields out of API responses.
- Validate IDs, dates, statuses, and request bodies.
- Return safe errors for invalid or unauthorized operations.
- Preserve shared authentication and authorization implementations.

## Documentation

- [`docs/branch-workflow.md`](docs/branch-workflow.md) — Git branches and contribution conventions
- [`docs/architecture.md`](docs/architecture.md) — architecture and module boundaries
- [`docs/development.md`](docs/development.md) — development and verification conventions

## CI

GitHub Actions runs `.github/workflows/ci.yml` for pushes and pull requests targeting `main` or `develop`.

The workflow checks `frontend/package.json` and `server/package.json` if each project exists. It uses `npm ci` when a lockfile is present and otherwise uses `npm install`; available lint, test, and build scripts are executed.
