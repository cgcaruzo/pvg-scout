import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const esRutaPVG = pathname.startsWith("/pvg");
  const esRutaLogin = pathname === "/pvg/login";
  const esRutaAPI = pathname.startsWith("/api");
  const esRutaEstatica = pathname.includes(".") && !pathname.startsWith("/pvg");

  if (esRutaEstatica) {
    return NextResponse.next();
  }

  if (!esRutaPVG || esRutaLogin) {
    return NextResponse.next();
  }

  const token = request.cookies.get("sesion")?.value;

  if (!token) {
    const url = new URL("/pvg/login", request.url);
    return NextResponse.redirect(url);
  }

  try {
    const { jwtVerify } = await import("jose");
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "default-secret-change-me");
    const { payload } = await jwtVerify(token, secret);
    
    return NextResponse.next();
  } catch {
    const url = new URL("/pvg/login", request.url);
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ["/pvg/:path*"],
};