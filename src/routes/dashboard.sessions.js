import { Router } from "express";
import { dashboardAuth } from "../middleware/dashboardAuth.js";
import {
  ownedSessions,
  assertOwned,
  createOwnedSession,
  qrState,
  toPublicSession,
  getSession,
} from "../services/waSessions.js";
import { asyncHandler } from "../lib/errors.js";

// Lets the developer portal manage WhatsApp numbers using the dashboard
// session token (so users don't have to paste a raw API key to connect).
const router = Router();
router.use(dashboardAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const sessions = await ownedSessions(req.account.id);
    res.json({ data: sessions.map(toPublicSession) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { session, id } = await createOwnedSession(req.account.id, req.body?.name);
    res.status(201).json({ ...toPublicSession(session), id, status: "starting" });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    await assertOwned(req.account.id, req.params.id);
    const session = await getSession(req.params.id);
    res.json(toPublicSession(session));
  })
);

router.get(
  "/:id/qr",
  asyncHandler(async (req, res) => {
    res.json(await qrState(req.account.id, req.params.id));
  })
);

export default router;
