import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks/clerk",
]);

const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);


const isUserSpecificRoute = createRouteMatcher(["/cart","/home"]);

const isAdminSpecificRoute = createRouteMatcher(["/dashboard(.*)","/newproduct","/allusers(.*)","/allproducts(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const pathname = req.nextUrl.pathname;
  const { userId, sessionClaims } = await auth();

  const userRole = (sessionClaims?.publicMetadata as { role: string })?.role;
  console.log(userRole);

  if (!isPublicRoute(req)) {
    await auth.protect();
  }

  if (userId && isAuthRoute(req)) {
    console.log(isAuthRoute(req));
    return NextResponse.redirect(new URL("/home", req.url));
  }

  if (userId && pathname === "/") {
    return NextResponse.redirect(new URL("/home", req.url));
  }
  if (userId && userRole === "admin" && isUserSpecificRoute(req)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  if (userId && userRole === "user" && isAdminSpecificRoute(req)) {
    const refer = req.headers.get("refer");
    if (refer) {
      return NextResponse.redirect(refer);
    }
    return NextResponse.redirect(new URL("/home", req.url));
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
