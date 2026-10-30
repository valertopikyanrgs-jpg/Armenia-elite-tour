import { ADMIN_COOKIE, createSessionToken, passwordsMatch } from "@/lib/admin-auth";
import { NextResponse } from "next/server";

const attempts = new Map<string, { count: number; at: number }>();

export async function POST(request: Request) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const prior = attempts.get(ip);
  if (prior && now - prior.at < 10 * 60 * 1000 && prior.count >= 8) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  if (!passwordsMatch(password, expected)) {
    const count = prior && now - prior.at < 10 * 60 * 1000 ? prior.count + 1 : 1;
    attempts.set(ip, { count, at: now });
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  attempts.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
