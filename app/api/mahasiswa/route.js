// app/api/mahasiswa/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const list = await prisma.mahasiswa.findMany({ include: { matakuliah: { select: { id: true, nama: true }}}});
    return NextResponse.json({ success: true, message: "Mahasiswa fetched", data: list }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { nim, name, semester, matakuliahId } = await request.json();
    if (!nim || !name || typeof semester !== "number") {
      return NextResponse.json({ success: false, error: "nim, name, semester diperlukan (semester number)", code: 400 }, { status: 400 });
    }

    const created = await prisma.mahasiswa.create({
      data: {
        nim,
        name,
        semester,
        matakuliah: matakuliahId ? { connect: { id: matakuliahId } } : undefined
      },
      include: { matakuliah: true }
    });

    return NextResponse.json({ success: true, message: "Mahasiswa created", data: created }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}
