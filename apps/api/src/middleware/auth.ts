import type { RequestHandler } from "express";
import { verifyAccessToken } from "../security/tokens.js";
import { Session } from "../models/Session.js";

export function extractBearerToken(header?: string): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(header?.trim() ?? "");
  return match?.[1] ?? null;
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) return res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    const claims = verifyAccessToken(token);
    if (!claims) return res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Access token is invalid or expired" } });
    const session = await Session.findOne({ _id: claims.sid, accountId: claims.sub, revokedAt: null, expiresAt: { $gt: new Date() } }).select("_id").lean();
    if (!session) return res.status(401).json({ error: { code: "SESSION_REVOKED", message: "Session is no longer active" } });
    req.auth = { accountId: claims.sub, sessionId: claims.sid };
    next();
  } catch (error) { next(error); }
};
