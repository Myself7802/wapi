import { Router } from "express";
import {
  createAccount,
  authenticate,
  issueSession,
  revokeSession,
} from "../services/accounts.js";
import { dashboardAuth } from "../middleware/dashboardAuth.js";
import { asyncHandler } from "../lib/errors.js";

const router = Router();

router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { email, password, name } = req.body || {};
    const account = createAccount({ email, password, name });
    const token = issueSession(account.id);
    res.status(201).json({ token, account });
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const account = authenticate({ email, password });
    const token = issueSession(account.id);
    res.json({ token, account });
  })
);

router.post(
  "/logout",
  dashboardAuth,
  asyncHandler(async (req, res) => {
    revokeSession(req.sessionToken);
    res.json({ ok: true });
  })
);

router.get(
  "/me",
  dashboardAuth,
  asyncHandler(async (req, res) => {
    res.json({ account: req.account });
  })
);

export default router;
