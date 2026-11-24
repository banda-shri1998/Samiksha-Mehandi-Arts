import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const REVIEW_ADMIN_COOKIE = "review_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function getPassword() {
  return process.env.REVIEW_ADMIN_PASSWORD;
}

function signatureFor(expiration: string, password: string) {
  return createHmac("sha256", password).update(expiration).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export function isReviewAdminPasswordValid(candidate: string) {
  const password = getPassword();
  return Boolean(password && safeEqual(candidate, password));
}

export function createReviewAdminCookie() {
  const password = getPassword();
  if (!password) throw new Error("REVIEW_ADMIN_PASSWORD is not configured.");
  const expiration = String(Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS);
  const signature = signatureFor(expiration, password);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${REVIEW_ADMIN_COOKIE}=${expiration}.${signature}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function clearReviewAdminCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${REVIEW_ADMIN_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secure}`;
}

export function hasReviewAdminSession(request: Request) {
  const password = getPassword();
  if (!password) return false;

  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REVIEW_ADMIN_COOKIE}=`));
  const value = cookie?.slice(REVIEW_ADMIN_COOKIE.length + 1) ?? "";
  const [expiration, suppliedSignature] = value.split(".");
  if (!expiration || !suppliedSignature || !/^\d+$/.test(expiration)) return false;
  if (Number(expiration) <= Math.floor(Date.now() / 1000)) return false;

  return safeEqual(suppliedSignature, signatureFor(expiration, password));
}

export function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
