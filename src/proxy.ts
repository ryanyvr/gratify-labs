import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { checkFeatureAccess } from "@/lib/rbac";

const isPublicRoute = createRouteMatcher(["/", "/login(.*)", "/sign-in(.*)", "/sign-up(.*)"]);
const isFeatureRoute = createRouteMatcher(["/features/(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname === "/") {
    const { userId } = await auth();
    const url = req.nextUrl.clone();
    url.pathname = userId ? "/dashboard" : "/login";
    return NextResponse.redirect(url);
  }

  if (!isPublicRoute(req)) {
    await auth.protect();
  }

  const { userId, sessionClaims } = await auth();
  if (!userId) {
    return NextResponse.next();
  }

  const claims = sessionClaims as
    | { publicMetadata?: { role?: string }; public_metadata?: { role?: string } }
    | undefined;
  const userRole =
    claims?.publicMetadata?.role ?? claims?.public_metadata?.role ?? "iso_user";
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-user-role", userRole);

  if (isFeatureRoute(req)) {
    const [, , slug] = req.nextUrl.pathname.split("/");
    let hasAccess = false;

    if (slug) {
      try {
        hasAccess = await checkFeatureAccess(slug, userRole, userId);
      } catch (error) {
        console.error("Feature access middleware check failed", {
          featureSlug: slug,
          userId,
          error,
        });
      }
    }

    if (!hasAccess) {
      const deniedUrl = new URL("/dashboard?denied=true", req.url);
      return NextResponse.redirect(deniedUrl);
    }
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
