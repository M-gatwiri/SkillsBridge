# SkillBridge Git and GitHub Workflow

## Branches

- `main` contains stable, production-ready code.
- `develop` is the integration branch for reviewed feature work.
- Feature work is developed in topic branches created from `develop`.

## Branch naming

Use one of these prefixes:

- `feat/short-description` for features
- `fix/short-description` for bug fixes
- `docs/short-description` for documentation
- `test/short-description` for tests
- `chore/short-description` for configuration and maintenance

## Development flow

1. Create a branch from `develop`.
2. Make changes for one GitHub issue only.
3. Test the implementation.
4. Commit using the Conventional Commits format.
5. Push the feature branch and open a pull request into `develop`.
6. Request review and require CI to pass.
7. Merge the approved pull request.
8. Use a separately reviewed pull request to integrate `develop` into `main`.

Do not push unfinished work directly to `main` or `develop`.

## Commit convention

Use Conventional Commits:

```text
type: description
```

Common types:

- `feat`: a new feature
- `fix`: a bug fix
- `docs`: documentation
- `test`: tests
- `chore`: configuration or maintenance

Issue-specific commits should use their exact approved commit message.

## Pull requests

Every pull request should include:

- A clear title and summary
- A reference to the GitHub issue
- Testing performed
- Notes about dependencies or work owned by another developer
- Screenshots or manual test instructions for visible UI changes

## Required GitHub branch protection

The repository owner must manually configure protection in GitHub for `main` and `develop`:

- Require pull requests before merging
- Require at least one approving review
- Require the `SkillBridge CI / Build and test` status check
- Prevent force pushes
- Prevent branch deletion
- Do not allow administrators to bypass protection

The repository owner controls GitHub settings, issue status, pushing, merging, and deployment.
