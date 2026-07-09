import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const ADMIN_COOKIE = "lychnidia_admin_session";
const SESSION_VALUE = "admin";

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function signSession() {
  const secret = sessionSecret();
  if (!secret) {
    return "";
  }
  return createHmac("sha256", secret).update(SESSION_VALUE).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function isAdminConfigured() {
  return !getAdminSetupError();
}

export function getAdminSetupError() {
  const missing: string[] = [];
  if (!process.env.ADMIN_PASSWORD) {
    missing.push("ADMIN_PASSWORD");
  }
  if (!process.env.ADMIN_SESSION_SECRET) {
    missing.push("ADMIN_SESSION_SECRET");
  }

  if (!missing.length) {
    return "";
  }

  return `${missing.join(" and ")} must be configured before using the admin panel.`;
}

export function verifyAdminPassword(password: string) {
  const configured = process.env.ADMIN_PASSWORD || "";
  return Boolean(configured) && safeEqual(password, configured);
}

export async function isAdminAuthenticated() {
  const expected = signSession();
  if (!expected) {
    return false;
  }
  const cookieStore = await cookies();
  const actual = cookieStore.get(ADMIN_COOKIE)?.value || "";
  return safeEqual(actual, expected);
}

export async function setAdminSession() {
  const signature = signSession();
  if (!signature) {
    return false;
  }
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, signature, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return true;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
