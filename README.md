# Expense tracker

Monthly checklist for bills, EMIs, loans and one-time expenses, with history and forecast.
A single static `index.html`; no install or build step. Open it in a browser to run it locally.

## Deploy on GitHub Pages
1. Commit and push to the `main` branch.
2. Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a few minutes, open `https://<username>.github.io/<repository>/`.

## Data
Signed in with Google, data is saved in Cloud Firestore (`users/{uid}/items`) and syncs between devices.
Signed out, it stays in that browser's localStorage. Data is never written to the repository.
Access is controlled by the Firestore rules. Download a backup monthly.

## App versioning

Every Git commit automatically increments the patch version in the UI from `MAJOR.MINOR.PATCH`, such as `App v1.0.1` to `App v1.0.2`.

The repository hook is configured with:

```powershell
git config core.hooksPath scripts/hooks
```

The pre-commit hook runs `scripts/bump-app-version.ps1` and stages the updated `index.html` in the commit.
