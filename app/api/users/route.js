// app/api/users/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const UserSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["USER","ADMIN","PUBLIC"]).optional(),
});

export async function GET() {
  try {
    const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true }});
    return NextResponse.json({ success: true, message: "Users fetched", data: users }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = UserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Input tidak valid", code: 400, data: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const hashed = await bcrypt.hash(parsed.data.password, 10);
    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: hashed,
        role: parsed.data.role ?? "USER"
      },
      select: { id: true, name: true, email: true, role: true }
    });

    return NextResponse.json({ success: true, message: "User created", data: created }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Server Error", code: 500 }, { status: 500 });
  }
}
