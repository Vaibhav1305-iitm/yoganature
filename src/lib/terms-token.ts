import crypto from "node:crypto";

const SECRET =
  process.env.YOGANATURE_TERMS_SECRET ?? "yoganature-local-dev-terms-gate-secret-2026";
const TTL_MS = 30 * 60 * 1000; // 30 minutes

export function createTermsToken(): string {
  const issuedAt = Date.now().toString();
  const sig = crypto.createHmac("sha256", SECRET).update(issuedAt).digest("hex");
  return `${issuedAt}.${sig}`;
}

export function verifyTermsToken(token: string | undefined): { valid: boolean; agreedAt?: string } {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [issuedAtStr, sig] = parts;
  const issuedAt = Number(issuedAtStr);
  if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > TTL_MS) {
    return { valid: false };
  }

  const expected = crypto.createHmac("sha256", SECRET).update(issuedAtStr).digest("hex");
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  return { valid: true, agreedAt: new Date(issuedAt).toISOString() };
}
