// app/api/auth/register/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: "Input tidak lengkap", code: 400 }, { status: 400 });
    }

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    const created = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: role ?? "USER",
      },
      select: { id: true, name: true, email: true, role: true }
    });

    return NextResponse.json({ success: true, message: "User created", data: created }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}
