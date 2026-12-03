import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import Users from "../models/UserModel.js";

const USER_TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;
const ADMIN_TOKEN_LIFETIME_SECONDS = 60 * 60;
let generatedSecret;

function getTokenSecret() {
  const configuredSecret = process.env.AUTH_TOKEN_SECRET;
  if (configuredSecret) {
    if (configuredSecret.length < 32) {
      throw new Error("AUTH_TOKEN_SECRET must be at least 32 characters long");
    }
    return configuredSecret;
  }

  if (!generatedSecret) {
    generatedSecret = randomBytes(32).toString("hex");
    console.warn(
      "AUTH_TOKEN_SECRET is not configured; authentication tokens will expire when the server restarts."
    );
  }
  return generatedSecret;
}

function sign(payload) {
  return createHmac("sha256", getTokenSecret())
    .update(payload)
    .digest("base64url");
}

export function createAuthToken(user) {
  const lifetime =
    Number(user.user_type_id) === 3
      ? ADMIN_TOKEN_LIFETIME_SECONDS
      : USER_TOKEN_LIFETIME_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(user.user_id),
      exp: Math.floor(Date.now() / 1000) + lifetime,
    })
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

function verifyAuthToken(token) {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) {
    throw new Error("Invalid token");
  }

  const expected = Buffer.from(sign(payload), "base64url");
  const received = Buffer.from(signature, "base64url");
  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    throw new Error("Invalid token");
  }

  const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (
    !Number.isSafeInteger(Number(claims.sub)) ||
    Number(claims.sub) < 1 ||
    !Number.isSafeInteger(claims.exp) ||
    claims.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new Error("Expired or invalid token");
  }
  return claims;
}

export async function requireAuthenticated(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: "Authentication required" });
  }

  let claims;
  try {
    claims = verifyAuthToken(match[1]);
  } catch {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  try {
    const user = await Users.findOne({
      user_id: Number(claims.sub),
      is_active: { $ne: false },
    });
    if (!user) {
      return res.status(401).json({ error: "Account is inactive or unavailable" });
    }
    req.authUser = user;
    return next();
  } catch {
    return res.status(500).json({ error: "Could not verify the current session" });
  }
}

export function requireAdmin(req, res, next) {
  if (Number(req.authUser?.user_type_id) !== 3) {
    return res.status(403).json({ error: "Admin access required" });
  }
  return next();
}
