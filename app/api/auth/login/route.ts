import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";
import { User } from "@/lib/types";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
} from "@/lib/session";

// Hash of a random throwaway value. Compared against when the email is
// unknown, so a missing account takes as long to reject as a wrong password
// (avoids revealing which emails have accounts).
const DUMMY_HASH =
  "$2b$12$RvfzWU7DwWIzJTfkvPTRUeCdsWjAm7j7JAg605ifT4JWxiEJHOiGy";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "email and password are required" },
        { status: 400 }
      );
    }

    const result = (await sql`
      SELECT id, name, email, password, avatar_url, created_at
      FROM users
      WHERE email = ${email}
    `) as User[];

    const user = result[0];
    const passwordMatches = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH
    );

    if (!user || !passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Never send the password hash back to the client.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _hash, ...safeUser } = user;

    const response = NextResponse.json(safeUser);

    // TODO: Swap this hand-rolled session cookie for Auth.js later.
    response.cookies.set(SESSION_COOKIE, createSessionToken(user.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Failed to log in" },
      { status: 500 }
    );
  }
}
