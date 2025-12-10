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

// =================== GET MAHASISWA ===================
export async function GET(request, context) {
  try {
    const params = await context.params;
    const id = parseInt(params.id);

    if (isNaN(id))
      return NextResponse.json(
        { success: false, error: "ID tidak valid", code: 400 },
        { status: 400 }
      );

    const data = await prisma.mahasiswa.findUnique({
      where: { id },
      include: { matakuliah: true }
    });

    if (!data)
      return NextResponse.json(
        { success: false, error: "Mahasiswa not found", code: 404 },
        { status: 404 }
      );

    return NextResponse.json(
      { success: true, message: "Mahasiswa fetched", data },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET MHS ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}

// =================== UPDATE MAHASISWA ===================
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

    if (body.name !== undefined) update.name = body.name;
    if (body.nim !== undefined) update.nim = body.nim;
    if (body.semester !== undefined) update.semester = body.semester;
    if (body.matakuliahId !== undefined) update.matakuliahId = body.matakuliahId;


    const updated = await prisma.mahasiswa.update({
      where: { id },
      data: update
    });

    return NextResponse.json(
      { success: true, message: "Mahasiswa updated", data: updated },
      { status: 200 }
    );
  } catch (err) {
    console.error("PUT MHS ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}

// =================== DELETE MAHASISWA (ADMIN ONLY) ===================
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

    const deleted = await prisma.mahasiswa.delete({ where: { id } });

    return NextResponse.json(
      { success: true, message: "Mahasiswa deleted", data: deleted },
      { status: 200 }
    );
  } catch (err) {
    console.error("DELETE MHS ERROR:", err);
    return NextResponse.json(
      { success: false, error: "Server Error", code: 500 },
      { status: 500 }
    );
  }
}
