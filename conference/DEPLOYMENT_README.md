# Deployment instructions for Conference

This document explains how to build and deploy the Conference app to a static hosting provider (Netlify, Vercel, GitHub Pages) or a simple static server.

Required environment variables
- VITE_SUPABASE_URL (required)
- VITE_SUPABASE_ANON_KEY (required)

Optional (see `.env.example`):
- VITE_APP_NAME, VITE_APP_VERSION, feature flags, analytics keys, etc.

Quick local production preview

1. Install dependencies:

```powershell
npm install
```

2. Build the app for production:

```powershell
npm run build
```

3. Serve the `dist` folder locally (for a quick smoke test):

```powershell
npm run start:prod
# then open http://localhost:3000
```

Recommended deployment options

- Vercel: Set the build command to `npm run build` and the output directory to `dist`. Add the required environment variables in the project settings.
- Netlify: Set the build command to `npm run build` and the publish directory to `dist`. Add required environment variables.
- GitHub Pages: Build locally and push the `dist` folder to the `gh-pages` branch (or use an action to automate this).

Notes & recommendations
- Ensure `VITE_*` env vars are set in the hosting environment. Vite replaces them at build time.
- The app splits vendors into chunks; monitor the main `vendor_react` chunk size if you add more large libraries.
- If you plan to serve from a subpath (e.g., https://example.com/app), set the `base` option in `vite.config.js` before building.

Troubleshooting
- If you see missing assets (404s) after deploying on a subpath, set `base: '/your-subpath/'` in `vite.config.js` and rebuild.
- If Supabase is not configured correctly, the app logs an error; ensure the two required VITE_* variables are present.
