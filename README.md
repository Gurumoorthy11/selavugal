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
