import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";

  if (host.includes("joeyokeadmin.joeyoke.com") && !url.pathname.startsWith("/joeyokeadmin")) {
    const path = url.pathname === "/" ? "" : url.pathname;
    url.pathname = `/joeyokeadmin${path}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|assets|joeyoke-logo.png).*)"],
};
