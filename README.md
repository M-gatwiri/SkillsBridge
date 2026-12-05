# SkillBridge

SkillBridge is a career development platform for students and graduates. It helps learners identify skill gaps, access learning opportunities, connect with mentors, find internships and entry-level work, submit applications, and monitor career development.

## Sustainable Development Goals

- **SDG 4 — Quality Education**
- **SDG 8 — Decent Work and Economic Growth**

## Current implementation status

Issues 1–18 have implementation or documentation artifacts from the isolated development plan. The final repository integration, branch merging, database setup, and GitHub project-board updates remain under team control.

Implemented backend domains include:

- Employer and organization profiles
- Mentor profiles and matching
- Opportunity management
- Mentorship requests and scheduling
- User and organization moderation
- Notifications
- Administrator dashboard and analytics
- Authentication and role infrastructure through shared Developer 2 branches

The React frontend includes mentor discovery, mentor details, mentorship dashboard states, API service integration, and responsive styling.

## Technology

- React and Vite
- Node.js and Express
- MongoDB and Mongoose
- JWT authentication
- Axios
- GitHub Actions

## Repository structure

```text
frontend/src/
  components/
  context/
  pages/
  services/
  assets/
server/src/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
server/tests/
docs/
.github/workflows/
```

## Prerequisites

- Node.js 20+
- npm
- MongoDB
- Git

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to the backend `/api` URL.

## Backend setup

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The backend default port is `5000`.

## Environment variables

Never commit real credentials. Use placeholder values in source control.

Backend variables:

- `PORT`
- `NODE_ENV`
- `MONGODB_URI`
- `CLIENT_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

Frontend variables:

- `VITE_API_URL`

## Testing

Backend:

```bash
cd server
npm test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Documentation

- [Architecture](docs/architecture.md)
- [Development guide](docs/development.md)
- [Branch workflow](docs/branch-workflow.md)
- [API reference](docs/api.md)
- [End-to-end testing report](docs/end-to-end-testing.md)
- [Deployment preparation](docs/deployment.md)

## Security

- Role and ownership checks must remain on the backend.
- Never trust frontend role values.
- Employers may only manage their own opportunities and organization.
- Mentors may only manage their own profile and mentorship records.
- Users may only access their own private notifications.
- Never commit passwords, JWT secrets, API keys, or database credentials.

## Workflow

Use `main` for stable code and `develop` for integration. Create one feature branch per issue and open pull requests for review. Never push or deploy without explicit authorization.
