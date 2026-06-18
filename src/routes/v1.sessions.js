import { Router } from "express";
import {
  ownedSessions,
  assertOwned,
  createOwnedSession,
  qrState,
  toPublicSession,
  getSession,
} from "../services/waSessions.js";
import { logUsage } from "../services/usage.js";
import { asyncHandler } from "../lib/errors.js";

const router = Router();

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
    logUsage({
      accountId: req.account.id,
      keyId: req.apiKey.id,
      endpoint: "POST /v1/sessions",
      status: 201,
    });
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

// Returns the QR code (data URL) to scan, or connected=true once linked.
router.get(
  "/:id/qr",
  asyncHandler(async (req, res) => {
    res.json(await qrState(req.account.id, req.params.id));
  })
);

export default router;
export { assertOwned };
