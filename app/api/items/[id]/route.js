import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";

async function getUserFromToken(request) {
  try {
    const auth = request.headers.get("authorization");
    if (!auth?.startsWith("Bearer ")) return null;
    const token = auth.split(" ")[1];

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

// =================== GET MATAKULIAH ===================
export async function GET(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    if (isNaN(id))
      return NextResponse.json(
        { success: false, error: "ID tidak valid", code: 400 },
        { status: 400 }
      );

    const item = await prisma.matakuliah.findUnique({
      where: { id },
      include: { mahasiswa: true }
    });

    if (!item)
      return NextResponse.json(
        { success: false, error: "Item not found", code: 404 },
        { status: 404 }
      );

    return NextResponse.json(
      { success: true, message: "Item fetched", data: item },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET ITEM ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}

// =================== UPDATE MATAKULIAH ===================
export async function PUT(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    const payload = await getUserFromToken(request);
    if (!payload)
      return NextResponse.json(
        { success: false, error: "Unauthorized", code: 401 },
        { status: 401 }
      );

    const body = await request.json();
    const update = {};

    if (body.nama !== undefined) update.nama = body.nama;
    if (body.sks !== undefined) update.sks = body.sks;

    const updated = await prisma.matakuliah.update({
      where: { id },
      data: update
    });

    return NextResponse.json(
      { success: true, message: "Item updated", data: updated },
      { status: 200 }
    );
  } catch (err) {
    console.error("PUT ITEM ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}

// =================== DELETE MATAKULIAH (ADMIN ONLY) ===================
export async function DELETE(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    const payload = await getUserFromToken(request);

    if (!payload)
      return NextResponse.json(
        { success: false, error: "Unauthorized", code: 401 },
        { status: 401 }
      );

    if (payload.role !== "ADMIN")
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin only", code: 403 },
        { status: 403 }
      );

    const deleted = await prisma.matakuliah.delete({ where: { id } });

    return NextResponse.json(
      { success: true, message: "Item deleted", data: deleted },
      { status: 200 }
    );
  } catch (err) {
    console.error("DELETE ITEM ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}
