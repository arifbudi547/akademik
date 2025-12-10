import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";

// Utility decode token
async function getUserFromToken(request) {
  try {
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) return null;
    const token = auth.split(" ")[1];

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

// =================== GET USER BY ID ===================
export async function GET(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "ID tidak valid", code: 400 },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found", code: 404 },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "User fetched", data: user },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET USER ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}

// =================== DELETE USER (ADMIN ONLY) ===================
export async function DELETE(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    const authUser = await getUserFromToken(request);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized", code: 401 },
        { status: 401 }
      );
    }
    if (authUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin only", code: 403 },
        { status: 403 }
      );
    }

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "ID tidak valid", code: 400 },
        { status: 400 }
      );
    }

    const deleted = await prisma.user.delete({ where: { id } });

    return NextResponse.json(
      { success: true, message: "User deleted", data: deleted },
      { status: 200 }
    );
  } catch (err) {
    console.error("DELETE USER ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}
