# Deployment Preparation

## Before deployment

- Merge and test all reviewed feature branches.
- Configure `main` and `develop` branch protection.
- Do not commit `.env`, database credentials, JWT secrets, or API keys.
- Run backend tests and frontend lint/build in CI.
- Configure CORS with the deployed frontend origin.
- Use TLS for every public endpoint.

## Backend environment

Required variables:

- `PORT`
- `NODE_ENV=production`
- `MONGODB_URI`
- `CLIENT_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

Use a platform secret manager. Do not use the example JWT secret.

## Backend build

The backend uses CommonJS and Node.js directly:

```bash
cd server
npm ci
npm start
```

Set the production entry provider to `src/server.js`.

## Frontend build

```bash
cd frontend
npm ci
npm run build
```

Set `VITE_API_URL` to the deployed backend `/api` URL.

The generated `frontend/dist` directory can be hosted on a static host or CDN.

## Verification

- Verify `/` and `/api/health`
- Verify authentication and role-protected endpoints
- Verify CORS and HTTPS origin
- Verify MongoDB connectivity
- Verify logging and error handling
- Run smoke tests for login, profiles, opportunities, mentorship, moderation, notifications, and dashboards

No deployment is performed until the repository owner approves publication.
