import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "selumi_admin_session";

function getSecret() {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("Configure ADMIN_SECRET");
  return secret;
}

function sign(value: string) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

export function createAdminToken() {
  const payload = `admin:${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token || !process.env.ADMIN_SECRET?.trim()) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const age = Date.now() - Number(payload.slice(6));
  if (!payload.startsWith("admin:") || !Number.isFinite(age) || age < 0 || age > 604800000) return false;
  const expected = sign(payload);
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function isAdminAuthed(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export { COOKIE_NAME };
