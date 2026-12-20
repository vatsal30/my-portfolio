import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Owner sign-in for rating: one password from RATER_PASSWORD, then a signed cookie.
 * The cookie holds only an expiry and an HMAC of it, keyed by the password, so
 * changing the password signs every browser out.
 */
export const RATER_COOKIE = "rater";
export const RATER_MAX_AGE = 30 * 24 * 60 * 60; // seconds
const MIN_LENGTH = 12;

/** The configured password, or undefined when rating is switched off (unset or too short). */
export function raterPassword(env: Record<string, string | undefined> = process.env): string | undefined {
  const p = env.RATER_PASSWORD;
  return p && p.length >= MIN_LENGTH ? p : undefined;
}

const digest = (s: string) => createHash("sha256").update(s).digest();
const sign = (password: string, exp: number) => createHmac("sha256", digest(`rater-cookie:${password}`)).update(String(exp)).digest("base64url");

export function checkPassword(input: string, password: string): boolean {
  return timingSafeEqual(digest(input), digest(password));
}

export function makeToken(password: string, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + RATER_MAX_AGE;
  return `${exp}.${sign(password, exp)}`;
}

export function verifyToken(token: string | undefined, password: string | undefined, now = Date.now()): boolean {
  if (!token || !password) return false;
  const [expText, mac] = token.split(".");
  const exp = Number(expText);
  if (!Number.isInteger(exp) || !mac || exp < now / 1000) return false;
  const expected = Buffer.from(sign(password, exp));
  const given = Buffer.from(mac);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
