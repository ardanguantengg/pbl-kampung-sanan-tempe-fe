import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://pbl-kampung-sanan-tempe-be-production.up.railway.app";

const protectedPaths = [
  "/dashboard",
  "/toko",
  "/produk",
  "/hampers",
  "/audit-log",
  "/analytics",
  "/ai-insight",
  "/pengetahuan",
];

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("sanan_token")?.value;
  const { pathname } = request.nextUrl;

  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  const isLogin = pathname === "/login";

  if (!token) {
    if (isProtected) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
  }

  let isValid = false;

  try {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    isValid = response.ok;
  } catch {
    return new NextResponse(
      "Server autentikasi tidak dapat dihubungi. Silakan coba lagi.",
      { status: 503 },
    );
  }

  if (!isValid) {
    if (isProtected) {
      const response = NextResponse.redirect(new URL("/login", request.url));

      response.cookies.delete("sanan_token");
      return response;
    }

    const response = NextResponse.next();
    response.cookies.delete("sanan_token");
    return response;
  }

  if (isLogin) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/toko/:path*",
    "/produk/:path*",
    "/hampers/:path*",
    "/audit-log/:path*",
    "/analytics/:path*",
    "/ai-insight/:path*",
    "/pengetahuan/:path*",
    "/login",
  ],
};
