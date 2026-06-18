import { Router } from "express";
import { sendText, sendImage } from "../openwa/client.js";
import { logUsage } from "../services/usage.js";
import { asyncHandler, badRequest } from "../lib/errors.js";
import { assertOwned } from "./v1.sessions.js";

const router = Router();

// POST /v1/messages
// { "sessionId": "...", "to": "+9199...", "type": "text", "text": "Hello" }
// { "sessionId": "...", "to": "+9199...", "type": "image", "url": "...", "caption": "..." }
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { sessionId, to, type = "text", text, url, caption } = req.body || {};
    if (!sessionId) throw badRequest("`sessionId` is required.");
    if (!to) throw badRequest("`to` (recipient phone number) is required.");

    await assertOwned(req.account.id, sessionId);

    let result;
    if (type === "text") {
      if (!text) throw badRequest("`text` is required for text messages.");
      result = await sendText(sessionId, to, text);
    } else if (type === "image") {
      if (!url) throw badRequest("`url` is required for image messages.");
      result = await sendImage(sessionId, to, url, caption);
    } else {
      throw badRequest(`Unsupported message type: ${type}`, "unsupported_type");
    }

    logUsage({
      accountId: req.account.id,
      keyId: req.apiKey.id,
      endpoint: "POST /v1/messages",
      status: 201,
      meta: { type, to },
    });

    res.status(201).json({
      id: result?.id || result?.messageId || null,
      status: "sent",
      to,
      type,
    });
  })
);

export default router;
