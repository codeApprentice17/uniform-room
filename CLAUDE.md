# Development workflow

1. Create a feature branch off `develop` and do the work there.
2. Let the user see the changes, then wait for their approval.
3. Only after approval, commit and push the feature branch.
4. Open a pull request into `develop`. Merge only once the `Tests` check passes.
5. After it is merged, update the local `develop` and delete the feature branch, including its copy on origin.

Change `main` only when the user asks, through a pull request from `develop`.

Never commit real cadet names or other personal information.
