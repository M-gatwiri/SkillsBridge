# SkillsBridge

SkillsBridge connects learners with career learning, mentors, and early-career opportunities. It addresses the gap between education and entry into work by helping students and graduates understand the skills they need, find relevant learning, and take practical next steps with guidance from experienced people.

The platform serves learners, mentors, and employers. Its goals align with **UN Sustainable Development Goal 4: Quality Education** and **SDG 8: Decent Work and Economic Growth**.

## Implemented features

### Learners

- Register as a learner and sign in with a session-backed JWT.
- View and update profile details and career interests.
- Add and manage self-reported skills and proficiency levels.
- Browse career paths and view a skills-gap comparison.
- Browse and search published learning resources.
- Browse published opportunities, open opportunity details, and submit applications.
- Review application status and withdraw eligible applications.
- Discover mentors, send mentorship requests, view request status, and cancel pending requests.
- View mentorship sessions associated with their account.

### Mentors

- Register and sign in as a mentor.
- View incoming mentorship requests and accept or decline pending requests.
- Schedule sessions for accepted requests and view authorized mentorship sessions.
- Appear in public mentor discovery when a mentor profile is available.

The frontend currently does not include a mentor profile editing screen.

### Employers

- Register and sign in as an employer.
- Create or update an organization profile.
- Create opportunities as drafts or published listings.
- View employer-owned opportunities, edit their details, and change publication status.
- See the number of employer-owned opportunities with published status.

Password reset, learning-resource progress tracking, and administration screens are not implemented in the frontend. The backend has some administration and notification APIs, but those are not presented as completed user workflows here.

## Technology

Versions below reflect the package manifests and installed frontend dependencies in this repository.

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React DOM, Vite 8, React Router DOM 7, Axios |
| Backend | Node.js, Express 5, Mongoose 9, MongoDB |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, browser `sessionStorage` |
| Development and checks | npm, ESLint 10, Node.js test runner, GitHub Actions |

## Prerequisites

- Git
- Node.js 20 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection URI

The frontend development server uses `http://localhost:5173` by default. The Express API uses port `5000` by default.

## Local setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd SkillsBridge
```

Replace `<repository-url>` with the clone URL for your project repository.

### 2. Start MongoDB

Use a local MongoDB Community Server or an Atlas database. The example URI targets a local MongoDB instance at `mongodb://127.0.0.1:27017/skillbridge`.

For a local installation, start the MongoDB service using your operating system's service manager. If you run `mongod` directly, create a data directory first and pass it with `--dbpath`. For Atlas, use the connection URI supplied by Atlas and ensure the database user and network access rules allow the development machine to connect.

For example, on Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force C:\data\db
mongod --dbpath C:\data\db
```

On macOS or Linux, use a local data directory such as `~/data/db`, or start the MongoDB service installed for your distribution.

### 3. Configure environment files

Copy the examples from the repository root.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
Copy-Item frontend/.env.example frontend/.env
```

**macOS/Linux/Git Bash:**

```bash
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env
```

Set these backend variables in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000` in the server. |
| `NODE_ENV` | Runtime environment. |
| `MONGODB_URI` | MongoDB connection URI. |
| `CLIENT_URL` | Frontend origin allowed by CORS; local default is `http://localhost:5173`. |
| `JWT_SECRET` | Private signing secret; the server requires at least 32 characters. |
| `JWT_EXPIRES_IN` | JWT lifetime, for example `1d`. |

Set `VITE_API_URL` in `frontend/.env` to the API base URL, including `/api`; the local example is `http://localhost:5000/api`.

Use private values only in the ignored `.env` files. Do not commit credentials, tokens, or secrets. The checked-in `.env.example` files contain development placeholders, not working credentials.

### 4. Install dependencies and start the API

Open a terminal at the repository root:

```bash
cd server
npm ci
npm run dev
```

The API waits for MongoDB before listening. `npm start` runs the server without the nodemon watcher.

### 5. Start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`.

## Useful commands

```bash
# Frontend, from frontend/
npm run lint
npm run build
npm run preview

# Backend, from server/
npm test
npm start
```

## Project structure

```text
frontend/
  src/
    components/routing/  Route protection and navigation controls
    context/             Authentication state and session restoration
    pages/               Learner, mentor, employer, and public screens
    services/            API and authentication services
server/
  src/
    config/              Database and environment configuration
    controllers/         API request handlers
    middleware/          Authentication, authorization, and errors
    models/              Mongoose models
    routes/              Mounted Express API routes
    services/            Shared business logic
  tests/                 Node.js backend tests
docs/                    API, architecture, setup, and workflow documentation
```

`frontend/` is the canonical frontend. The legacy `client/` application is no longer present in the current working tree.

## Screenshots

The application was inspected in a live browser against the local API, but genuine screenshot files could not be exported from the available browser session into the repository. No screenshots are embedded here; add captures under `docs/screenshots/` before submission for:

- `landing-page.png`
- `learner-dashboard.png`
- `mentor-dashboard.png`
- `employer-dashboard.png`
- `opportunity-details.png` or another important workflow

Embed the images here after capturing them from the running application; no image links are included until those files exist.

## Documentation

- [API reference](docs/api.md)
- [Architecture](docs/architecture.md)
- [Development guide](docs/development.md)
- [End-to-end testing record](docs/end-to-end-testing.md)
- [Deployment preparation](docs/deployment.md)
- [Branch workflow](docs/branch-workflow.md)

## Security notes

- Backend authentication, roles, and ownership checks are authoritative; frontend route guards are a navigation aid, not an API security boundary.
- The browser keeps the JWT in `sessionStorage`. Logging out removes it from that browser session; there is no server-side token revocation endpoint.
- Do not commit passwords, JWT secrets, Atlas credentials, or other private environment values.
