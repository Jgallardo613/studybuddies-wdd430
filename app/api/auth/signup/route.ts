import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";
import { NewUser } from "@/lib/types";

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;

export async function POST(request: Request) {
  try {
    const body: NewUser = await request.json();
    const { name, email: rawEmail, password } = body;

    if (!name || !rawEmail || !password)
      return NextResponse.json({ error: "name, email, and password are required" }, { status: 400 });

    const email = rawEmail.trim().toLowerCase();

    if (password.length < MIN_PASSWORD_LENGTH)
      return NextResponse.json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    try {
      const result = await sql`
        INSERT INTO users (name, email, password, avatar_url)
        VALUES (${name.trim()}, ${email}, ${passwordHash}, ${null})
        RETURNING id, name, email, avatar_url, created_at
      `;
      return NextResponse.json(result[0], { status: 201 });
    } catch (err: unknown) {
      if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "23505")
        return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
      throw err;
    }
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
