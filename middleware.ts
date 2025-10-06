import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const config = {
  matcher: "/((?!api|_next/static|assets|_next/image|favicons).*)",
};

const SECURE_PATHS: string[] = ["/home"];

function isSecurePath(pathname: string): boolean {
  const normalized = pathname === "/" ? "/home" : pathname;
  for (const securePath of SECURE_PATHS) {
    if (normalized.startsWith(securePath)) {
      return true;
    }
  }
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const access = request.cookies.get("access")?.value ?? null;

  if (!access && isSecurePath(pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}
