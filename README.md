# WAPI Cloud — WhatsApp API for developers

A third-party WhatsApp messaging API, similar in spirit to how OpenAI/Gemini
expose their models: developers sign up, create an **API key**, connect a
WhatsApp number, and send messages over a simple REST API.

This service is an **API gateway** that sits on top of the OpenWA engine
(the `server/` project in `../openwa`), adding:

- Developer accounts + dashboard login
- API key issuance / revocation (keys are hashed, shown once)
- Per-key rate limiting
- Per-account session isolation (accounts can't touch each other's numbers)
- Usage logging

```
Developer app ──API key──> WAPI Cloud (:4000) ──admin key──> OpenWA engine (:2785) ──> WhatsApp
Developer portal (:3000, web/) ──session token──> WAPI Cloud (:4000)
```

## Developer portal (frontend)

A full Next.js developer portal lives in [`web/`](./web): signup/login, API
key management, connect-a-WhatsApp-number (QR scan), a send-message playground,
usage stats, and docs. It can be deployed to Vercel. See
[`web/README.md`](./web/README.md) for running it and deployment notes.

```bash
cd web && npm install && npm run dev   # http://localhost:3000
```

The portal manages WhatsApp numbers through dashboard endpoints
(`/dashboard/sessions`) using the login session token, so developers don't
need to paste a raw API key just to connect a number.

## Requirements

- Node.js 20+ (uses `--env-file`)
- The OpenWA engine running (the `openwa/server` project, default `http://localhost:2785`)

## Setup

```bash
cd wapi
cp .env.example .env      # edit OPENWA_BASE_URL / OPENWA_API_KEY if needed
npm install
npm start                 # http://localhost:4000
```

## Concepts

| Thing | What it is |
|-------|------------|
| **Account** | A developer who signs up on the dashboard |
| **Session token** | Short-lived Bearer token for dashboard calls (login) |
| **API key** | `wapi_...` secret used by developer apps to call `/v1/*` |
| **Session** | A connected WhatsApp number (scan QR to link) |

---

## Dashboard API (for the developer portal UI)

Authenticate dashboard calls with `Authorization: Bearer <session token>`.

### Sign up
```bash
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","password":"supersecret","name":"Dev"}'
# -> { "token": "...", "account": { ... } }
```

### Log in
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","password":"supersecret"}'
```

### Create an API key (raw key shown ONCE)
```bash
curl -X POST http://localhost:4000/dashboard/keys \
  -H "Authorization: Bearer <session token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"My app"}'
# -> { "key": "wapi_abc123...", "id": "...", "prefix": "wapi_abc123" }
```

Other dashboard endpoints:

- `GET  /dashboard/keys` — list your keys (no secrets)
- `DELETE /dashboard/keys/:id` — revoke a key
- `GET  /dashboard/usage` — usage summary + recent calls
- `GET  /auth/me` — current account
- `POST /auth/logout`

---

## Public Developer API (`/v1`)

Authenticate with your API key, either header works:

```
Authorization: Bearer wapi_xxx
x-api-key: wapi_xxx
```

### 1. Connect a WhatsApp number

```bash
# Create a session
curl -X POST http://localhost:4000/v1/sessions \
  -H "Authorization: Bearer wapi_xxx" \
  -H "Content-Type: application/json" \
  -d '{"name":"main"}'

# Poll for the QR code, then scan it in WhatsApp > Linked Devices
curl http://localhost:4000/v1/sessions/<sessionId>/qr \
  -H "Authorization: Bearer wapi_xxx"
# -> { "status":"qr_ready", "connected":false, "qrCode":"data:image/png;base64,..." }
# Once linked: { "status":"connected", "connected":true }
```

- `GET /v1/sessions` — list your sessions
- `GET /v1/sessions/:id` — session status

### 2. Send a message

```bash
curl -X POST http://localhost:4000/v1/messages \
  -H "Authorization: Bearer wapi_xxx" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "<sessionId>",
    "to": "+919999999999",
    "type": "text",
    "text": "Hello from WAPI Cloud!"
  }'
```

Image message:
```json
{
  "sessionId": "<sessionId>",
  "to": "+919999999999",
  "type": "image",
  "url": "https://example.com/pic.jpg",
  "caption": "Optional caption"
}
```

Response:
```json
{ "id": "...", "status": "sent", "to": "+919999999999", "type": "text" }
```

### Errors

All errors are JSON:
```json
{ "error": { "code": "invalid_api_key", "message": "Invalid or missing API key." } }
```

Common codes: `bad_request`, `invalid_api_key`, `rate_limited`,
`session_not_found`, `engine_unreachable`.

### Rate limits

Each API key is limited to `RATE_LIMIT_PER_MINUTE` (default 60) requests/minute.
Responses include `X-RateLimit-Limit` and `X-RateLimit-Remaining`.

---

## Storage

For this MVP, data is stored as JSON files under `data/` (accounts, API keys,
usage). Swap `src/lib/store.js` for a real database (Postgres, etc.) before
scaling to production.

## Roadmap ideas

- ~~Web dashboard UI (Next.js) for signup/keys/usage~~ ✅ done — see `web/`
- Webhooks for inbound messages and delivery status
- More message types (video, document, location, polls)
- Billing / plans / quotas
- Postgres + Redis (rate limiting across instances)
