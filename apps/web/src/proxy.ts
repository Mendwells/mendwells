import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "mw_session";

// Runs before every page that `matcher` covers.
export function proxy(request: NextRequest) {
  // Has a session cookie: let them in.
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  // No cookie: go to the login page.
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Guard every page except the API, customer pages, login and static files.
  matcher: ["/((?!api/|track/|login$|_next/|icons/|icon\\.svg$).*)"],
};
