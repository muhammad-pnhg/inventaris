import { NextResponse } from "next/server";

const publicApiPaths = [
  "/api/auth/login",
];

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("inventaris_admin_session")?.value;

  const isPublicSettingsRead = pathname === "/api/settings" && request.method === "GET";

  if (pathname.startsWith("/api/") && !publicApiPaths.includes(pathname) && !isPublicSettingsRead && !session) {
    return NextResponse.json({ error: "Unauthorized. Silakan login sebagai admin." }, { status: 401 });
  }

  if (pathname === "/" && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/api/:path*"],
};
