import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import type { SessionData } from "./session";
import { sessionOptions } from "./session";
import { prisma } from "./prisma";

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session.user) return null;
  return session.user;
}

export async function login(email: string, password: string) {
  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) return { ok: false as const, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { ok: false as const, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };

  const session = await getSession();
  session.user = { id: user.id, email: user.email };
  await session.save();
  return { ok: true as const };
}

export async function logout() {
  const session = await getSession();
  session.destroy();
}

