import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { engineHealthy } from "./openwa/client.js";
import { errorHandler, notFound } from "./lib/errors.js";
import { apiKeyAuth } from "./middleware/apiKeyAuth.js";
import { rateLimit } from "./middleware/rateLimit.js";

import authRoutes from "./routes/auth.routes.js";
import keysRoutes from "./routes/keys.routes.js";
import dashboardSessions from "./routes/dashboard.sessions.js";
import v1Sessions from "./routes/v1.sessions.js";
import v1Messages from "./routes/v1.messages.js";

const app = express();

app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = config.corsOrigins;
      if (!origin || allowed.includes("*") || allowed.includes(origin)) cb(null, true);
      else cb(new Error(`CORS blocked: ${origin}`));
    },
  })
);
app.use(express.json({ limit: "1mb" }));

// ---------- Public meta ----------

app.get("/", (_req, res) => {
  res.json({
    name: "WAPI Cloud",
    description: "WhatsApp messaging API for developers",
    docs: "/docs",
    health: "/health",
  });
});

app.get("/health", async (_req, res) => {
  res.json({ ok: true, engine: await engineHealthy(), time: new Date().toISOString() });
});

// ---------- Dashboard (developer portal) ----------

app.use("/auth", authRoutes);
app.use("/dashboard", keysRoutes);
app.use("/dashboard/sessions", dashboardSessions);

// ---------- Public developer API (/v1) ----------
// Every /v1 request needs a valid API key and is rate-limited per key.

app.use("/v1", apiKeyAuth, rateLimit);
app.use("/v1/sessions", v1Sessions);
app.use("/v1/messages", v1Messages);

// ---------- Fallbacks ----------

app.use((req, _res, next) => next(notFound(`No route for ${req.method} ${req.path}`)));
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`WAPI Cloud API: http://localhost:${config.port}`);
  console.log(`OpenWA engine:  ${config.openwaBaseUrl}`);
  console.log(`CORS origins:   ${config.corsOrigins.join(", ")}`);
});
