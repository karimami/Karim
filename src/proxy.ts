import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const role = req.auth?.user?.role;

  const isSellerRoute = pathname.startsWith("/seller") && pathname !== "/seller/register";
  const isAdminRoute = pathname.startsWith("/admin");
  const isAccountRoute = pathname.startsWith("/account") || pathname.startsWith("/checkout");

  if (isSellerRoute || isAdminRoute || isAccountRoute) {
    if (!req.auth) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (isSellerRoute && role !== "SELLER" && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }
});

export const config = {
  matcher: ["/seller/:path*", "/admin/:path*", "/account/:path*", "/checkout/:path*"],
};
