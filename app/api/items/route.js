// app/api/items/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all items (Matakuliah) - token wajib (middleware ensures token)
export async function GET() {
  try {
    const items = await prisma.matakuliah.findMany({ include: { mahasiswa: { select: { id: true, nim: true, name: true } } }});
    return NextResponse.json({ success: true, message: "Items fetched", data: items }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}

// POST create item - token wajib (USER/ADMIN)
export async function POST(request) {
  try {
    const body = await request.json();
    const { nama, sks } = body;
    if (!nama || typeof sks !== "number") {
      return NextResponse.json({ success: false, error: "nama dan sks diperlukan (sks number)", code: 400 }, { status: 400 });
    }

    const created = await prisma.matakuliah.create({ data: { nama, sks }});
    return NextResponse.json({ success: true, message: "Item created", data: created }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}
