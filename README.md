# OdooStandupGen

Generates your daily standup message from your Odoo timesheets. Optionally polishes it with Google Gemini.

## How it works

- Sign in with your Odoo URL, database, username and password or API key.
- The app reads your timesheet entries for the last logged day (or a range you pick), groups them by project and task, and builds a "Yesterday / Today" message.
- Without an AI key you get a plain grouped summary; add a [Gemini](https://aistudio.google.com/) key in Settings for a polished one.

## Privacy

- Odoo credentials, your Gemini key, settings and history are stored **in your browser's localStorage** only. Use *Log out* to remove the saved credentials. Prefer a revocable Odoo API key over your password.
- Odoo blocks direct browser calls (CORS), so requests go through a stateless proxy at `/api/odoo`. It forwards only `authenticate` and `execute_kw`, accepts public `https` hosts only, and never logs or stores credentials.
- The Gemini key is sent straight from your browser to Google, never through the proxy.

## Development

```bash
npm install
npm test
npx vercel dev   # runs the app and the /api proxy locally
```

`npm run dev` serves the UI only (no proxy, so login will fail).

## Deploy

Import the repo in Vercel; the defaults in `vercel.json` are enough. No environment variables are needed.

## Secrets

CI runs [gitleaks](https://github.com/gitleaks/gitleaks) on every push. Never commit `.env` files or keys.
