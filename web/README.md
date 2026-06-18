# WAPI Cloud — Developer Portal (web)

A Next.js (App Router) frontend for the WAPI Cloud backend. Developers can:

- Sign up / log in
- Create, list, and revoke **API keys** (raw key shown once)
- Connect a **WhatsApp number** by scanning a QR code
- **Playground**: send a test text/image message with a real API key
- View **usage** and recent API activity
- Read the **API docs**

It talks to the backend (`../`, the Express API on `:4000`) over REST. No data
is stored in the frontend except the login session token and (optionally) a
playground API key in `localStorage`.

## Run locally

```bash
# 1. Start the backend first (in ../)
cd ..
npm install
npm start            # http://localhost:4000

# 2. Start this frontend
cd web
npm install
cp .env.example .env.local   # already points at http://localhost:4000
npm run dev          # http://localhost:3000
```

## Configuration

| Env var | What it is |
|---------|------------|
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the backend API. Local: `http://localhost:4000`. |

## Deploying to Vercel

1. Push this repo to GitHub.
2. In Vercel, **New Project** → import the repo → set **Root Directory** to `web`.
3. Add an environment variable `NEXT_PUBLIC_API_BASE_URL` pointing at your
   **publicly reachable** backend URL.
4. Deploy.

### Important: the backend must be reachable from the browser

The portal runs in the user's browser, so it calls `NEXT_PUBLIC_API_BASE_URL`
**directly**. `http://localhost:4000` only works on the same machine running
the backend.

To use a Vercel-hosted frontend with a backend on your own machine, expose the
backend over a public URL, for example:

```bash
# Cloudflare Tunnel
cloudflared tunnel --url http://localhost:4000

# or ngrok
ngrok http 4000
```

Then set `NEXT_PUBLIC_API_BASE_URL` to the tunnel URL, and add that Vercel
domain to the backend's `CORS_ORIGINS` (in `../.env`):

```
CORS_ORIGINS=http://localhost:3000,https://your-app.vercel.app
```

For a always-on production setup, deploy the backend to a host (Render, Fly,
Railway, a VPS, etc.) and point `NEXT_PUBLIC_API_BASE_URL` at it.
