# SkillBridge frontend

Use Node.js 20.19+ or 22.12+.

```sh
cd client
npm install
npm run dev
```

Start the team Express API on port 5000. Set `VITE_API_BASE_URL` in `client/.env` if using another API origin. The API must allow the Vite origin. Run `npm run build` for a production bundle.

The frontend uses the authentication, profile and skills routes available together on the team's `feat/user-skills-management` branch. Start that branch's backend with MongoDB and a populated skills catalogue to exercise the full assessment flow. Learner screens require a learner account.

The frontend compares self-assessments to two suggested career paths and recommends curated resources. It matches catalogue skills to roadmap skills by name. Profile experience, career goal and manually tracked applications are stored per learner in the current browser. The opportunity board links to external providers, where learners can check listings and apply. Application status is updated manually in the tracker.
