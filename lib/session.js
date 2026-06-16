import { cookies } from "next/headers";

export const sessionCookieName = "inventaris_admin_session";

export function createSessionValue(user) {
  return Buffer.from(JSON.stringify({
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    loggedInAt: new Date().toISOString(),
  })).toString("base64url");
}

export async function setSessionCookie(user) {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, createSessionValue(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookieName);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const value = cookieStore.get(sessionCookieName)?.value;
  if (!value) return null;

  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}
