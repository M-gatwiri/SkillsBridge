# SkillBridge API Reference

Base URL: `/api`

Protected endpoints require:

```text
Authorization: Bearer <JWT>
```

## Authentication

### POST `/auth/register`
Public. Registers learner, mentor, or employer.

### POST `/auth/login`
Public. Returns a JWT and public user fields.

### GET `/auth/me`
Protected. Returns the authenticated user.

## Profiles

### PUT `/profiles/organizations/me`
Employer only. Creates or updates the employer organization.

### GET `/profiles/organizations/:id`
Public. Returns organization public fields.

### PUT `/profiles/employers/me`
Employer only. Creates or updates the employer profile.

### GET `/profiles/employers/me`
Employer only. Returns the employer profile.

### PUT `/profiles/mentors/me`
Mentor only. Creates or updates the mentor profile.

### GET `/profiles/mentors`
Public. Supports `expertise`, `skill`, `location`, `search`, and `limit`.

### GET `/profiles/mentors/matches/me`
Learner only. Returns ranked mentor matches.

### GET `/profiles/mentors/:id`
Public. Returns one mentor profile.

## Opportunities

### GET `/opportunities`
Public published opportunities. Supports `category`, `location`, `type`, and `search`.

### POST `/opportunities`
Employer only. Creates an opportunity.

### GET `/opportunities/me`
Employer only. Lists owned opportunities.

### GET `/opportunities/:id`
Public for published opportunities; owner may view non-published opportunities.

### PATCH `/opportunities/:id`
Employer only and owner restricted.

### DELETE `/opportunities/:id`
Employer only and owner restricted.

Create/update fields: `title`, `description`, `category`, `location`, `requirements`, `type`, `applicationDeadline`, `status`.

## Mentorship

### GET `/mentorship/requests`
Learner or mentor. Returns requests visible to the authenticated role.

### POST `/mentorship/requests`
Learner only. Request fields: `mentorProfileId`, `message`, `goals`.

### PATCH `/mentorship/requests/:id/respond`
Mentor only. Body: `{ "status": "accepted" | "rejected" }`.

### PATCH `/mentorship/requests/:id/cancel`
Learner only. Cancels a pending or accepted request.

### GET `/mentorship/sessions`
Learner or mentor. Lists authorized sessions.

### POST `/mentorship/requests/:requestId/sessions`
Mentor only. Fields: `scheduledAt`, `durationMinutes`, `meetingLink`, `notes`.

## Administration

### GET `/admin/users`
Administrator only.

### PATCH `/admin/users/:id/status`
Administrator only. Body: `{ "isActive": true | false }`.

### GET `/admin/organizations`
Administrator only.

### PATCH `/admin/organizations/:id/status`
Administrator only. Body: `{ "verificationStatus": "pending" | "verified" | "rejected" }`.

## Notifications

### GET `/notifications`
Protected. Returns only the recipient's notifications.

### PATCH `/notifications/:id/read`
Protected. Marks one owned notification read.

### PATCH `/notifications/read-all`
Protected. Marks all owned notifications read.

## Dashboards

### GET `/dashboard`
Administrator only. Platform summary counts and recent users.

### GET `/analytics`
Administrator only. Role, opportunity, organization, request, session, and recent activity aggregates.

## Error format

Errors use the shared centralized error middleware with a JSON response containing `success: false`, `message`, and where appropriate `statusCode`.
