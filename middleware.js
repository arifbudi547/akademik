// middleware.js
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request) {
  const url = request.nextUrl.pathname;

  // Public routes under /api/auth/*
  if (url.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Allow public static or other public APIs (optional)
  if (url.startsWith("/api/public")) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { success: false, error: "Unauthorized", code: 401 },
      { status: 401 }
    );
  }

  const token = authHeader.split(" ")[1];
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    // Enforce role-based checks
    // /api/users/* => admin only
    if (url.startsWith("/api/users")) {
      if (!payload.role || payload.role !== "ADMIN") {
        return NextResponse.json(
          { success: false, error: "Forbidden: Admin only", code: 403 },
          { status: 403 }
        );
      }
    }

    // /api/items/* => token wajib (USER or ADMIN)
    if (url.startsWith("/api/items")) {
      // token already valid if jwtVerify passed
      // additional checks per-route (like DELETE) done in handler
    }

    // /api/mahasiswa/* => token wajib (USER or ADMIN)
    if (url.startsWith("/api/mahasiswa")) {
      // token valid
    }

    // attach payload to request (Next middleware can't mutate request body easily,
    // but routes can re-verify token or decode themselves; for simplicity routes will re-decode if needed)
    return NextResponse.next();
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Invalid token", code: 401 },
      { status: 401 }
    );
  }
}

export const config = {
  matcher: ["/api/:path*"],
};
