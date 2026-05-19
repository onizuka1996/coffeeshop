import { NextResponse } from "next/server";
import { z } from "zod";
import { login } from "@/lib/auth";

const Body = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  const res = await login(parsed.data.email, parsed.data.password);
  if (!res.ok) return NextResponse.json(res, { status: 401 });
  return NextResponse.json({ ok: true });
}

