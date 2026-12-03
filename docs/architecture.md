# SkillBridge Architecture

## System overview

SkillBridge uses a separate React frontend and Node.js/Express backend with MongoDB persistence.

```text
React frontend
      |
      | HTTP/JSON + JWT bearer token
      v
Express API
      |
      | Mongoose
      v
MongoDB
```

## Repository boundaries

### Frontend

The frontend is organized under `frontend/src`:

- `components`: reusable presentation and interaction components
- `pages`: route-level screens
- `services`: API clients and request functions
- `context`: shared frontend state
- `assets`: static resources

Business logic should stay in services or focused state modules where practical. Components should handle presentation and user interaction without duplicating authorization rules.

### Backend

The backend is organized under `server/src`:

- `config`: database and environment setup
- `controllers`: HTTP request and response handling
- `middleware`: authentication, authorization, validation, and error handling
- `models`: Mongoose schemas
- `routes`: API route registration
- `services`: reusable business logic
- `utils`: shared errors and helpers

`server/tests` contains backend tests.

## Developer ownership

### Developer 1

Owns learner-facing features and learner data interfaces.

### Developer 2

Owns shared authentication and authorization infrastructure:

- Database connection
- Shared `User` model
- JWT authentication
- Shared authorization middleware
- Core user/profile APIs

Developer 3 must reuse these interfaces and must not create a duplicate authentication or user system.

### Developer 3

Owns employer and organization management, opportunities, application workflows assigned to the issue scope, mentorship, moderation, notifications, analytics, integration, and quality work.

Feature-specific models are only appropriate after confirming they do not already exist. Examples include organizations, opportunities, applications, mentor profiles, mentorship requests, sessions, and notifications.

## Data and authorization

- The backend is the authority for roles and ownership.
- Protected endpoints must verify authentication.
- Role-based endpoints must verify the user's role.
- Employers may only manage opportunities and records belonging to their organization.
- Mentors may only manage their own mentor profile and authorized mentorship records.
- Users may only access their own private records and notifications.
- Administrators may access moderation and analytics only through protected endpoints.

## API conventions

The final API should use JSON request and response bodies and consistent HTTP status codes. Existing shared middleware should be used for centralized errors rather than introducing separate error formats.

No endpoints are documented as implemented until the relevant code is merged and verified.

## Integration status

The local `main` branch currently contains the repository structure and CI/workflow documentation. Authentication, backend setup, profiles, authorization, skills, and frontend setup work exists on remote feature branches and requires integration review.
