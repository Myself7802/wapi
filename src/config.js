import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT = path.resolve(__dirname, "..");
export const DATA_DIR = path.join(ROOT, "data");

export const config = {
  port: Number(process.env.PORT) || 4000,
  openwaBaseUrl: process.env.OPENWA_BASE_URL || "http://localhost:2785/api",
  openwaApiKey: process.env.OPENWA_API_KEY || "dev-admin-key",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  rateLimitPerMinute: Number(process.env.RATE_LIMIT_PER_MINUTE) || 60,
};
