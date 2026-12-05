# SkillBridge Development Guide

## Branch workflow

Use `main` for stable code and `develop` for integration. Create a feature branch from `develop` for each issue and open a pull request for review.

See [`branch-workflow.md`](branch-workflow.md) for branch names and commit conventions.

## Working on one issue

1. Inspect the repository and current Git status.
2. Identify dependencies and code ownership.
3. Plan the implementation and wait for approval.
4. Implement only the approved issue.
5. Run relevant tests and build checks.
6. Review changed files.
7. Create one separate Conventional Commit.
8. Wait for review and board confirmation before starting the next issue.

Do not push or close GitHub issues unless explicitly requested.

## Backend development

After backend setup is merged:

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The expected development server port is `5000` unless overridden by `PORT`.

Keep secrets in environment variables. Useful shared variables include:

- `MONGODB_URI` for MongoDB connection
- `JWT_SECRET` for JWT signing, if the integrated authentication implementation uses it
- `CLIENT_URL` for frontend CORS configuration
- `PORT` for the HTTP listener
- `NODE_ENV` for runtime mode

Use the actual `.env.example` merged for each implementation as the source of truth.

## Frontend development

After React/Vite setup is merged:

```bash
cd frontend
npm install
npm run dev
```

Use existing components and API services. Do not reimplement shared authentication or authorization behavior in the frontend.

## Validation

Run only checks supported by the current branch:

```bash
npm run lint
npm test
npm run build
```

Use `npm ci` when an npm lockfile exists and `npm install` otherwise.

Before committing:

```bash
git status
git diff --check
git diff --stat
git diff --name-status
```

Ensure no credentials, unrelated work, or files owned by another developer are included.

## Testing expectations

Tests should cover:

- Protected endpoints
- Role-based access
- Ownership restrictions
- Invalid identifiers and missing records
- Validation failures
- Frontend route protection
- Loading, error, and empty states
- Critical end-to-end workflows

Do not claim a test passed unless it was run successfully.

## Error handling

- Use centralized backend error handling when available.
- Never expose password hashes, tokens, or private fields.
- Return clear but safe messages for validation and authorization failures.
- Present loading, error, and empty states in frontend interfaces.

## CI

GitHub Actions runs the CI workflow for pushes and pull requests targeting `main` or `develop`. The workflow checks available frontend and backend packages and executes supported lint, test, and build scripts.
