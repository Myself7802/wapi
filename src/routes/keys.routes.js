import { Router } from "express";
import { dashboardAuth } from "../middleware/dashboardAuth.js";
import { createKey, listKeys, revokeKey } from "../services/apiKeys.js";
import { listUsage, usageSummary } from "../services/usage.js";
import { asyncHandler } from "../lib/errors.js";

const router = Router();
router.use(dashboardAuth);

router.get(
  "/keys",
  asyncHandler(async (req, res) => {
    res.json({ keys: listKeys(req.account.id) });
  })
);

router.post(
  "/keys",
  asyncHandler(async (req, res) => {
    const { name } = req.body || {};
    // `key` (raw) is returned only here, once.
    const created = createKey(req.account.id, name);
    res.status(201).json(created);
  })
);

router.delete(
  "/keys/:id",
  asyncHandler(async (req, res) => {
    const key = revokeKey(req.account.id, req.params.id);
    res.json(key);
  })
);

router.get(
  "/usage",
  asyncHandler(async (req, res) => {
    res.json({
      summary: usageSummary(req.account.id),
      recent: listUsage(req.account.id, 100),
    });
  })
);

export default router;
