---
name: release
description: Prepare a new version of Arcane Gambit, with the version number, the in-app update notes and all checks. Use when the owner says release, ship, publish, new version or put it live.
---

# Release

1. List what changed since the last release: `git log --oneline` back to the last "Release" commit.
2. Choose the number: a fix is 2.2.**2**, a new feature is 2.**3**.0.
3. Set `version` in `package.json`, and add the same version at the **top** of `src/releases.json`. Players read these notes in the app, so write what they will notice, in plain English, one short sentence each.
4. Run `npm test`, `npm run build` and `npm run test:e2e`. Stop if any of them fails.
5. Use `phone-check` on every screen that changed and send the pictures.
6. Commit as `Release X.Y.Z: <what changed>` on a branch and push it.
7. **Stop and ask before merging.** A push to `main` goes live on Vercel and GitHub Pages.
8. After the merge, check that the workflow passed on GitHub, then ask the owner to open the app on their phone and accept the update.

If a fix only needs to reach players once, ship it together with other work. Every release asks each player to restart the app.
