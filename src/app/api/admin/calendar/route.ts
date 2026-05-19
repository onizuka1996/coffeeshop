import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const UpsertBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isOpen: z.boolean(),
  note: z.string().optional().default("")
});

const DeleteBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

async function listForMonth(monthISO: string) {
  return prisma.shopDayStatus.findMany({
    where: { date: { startsWith: monthISO } },
    orderBy: { date: "asc" }
  });
}

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = UpsertBody.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  await prisma.shopDayStatus.upsert({
    where: { date: parsed.data.date },
    update: { isOpen: parsed.data.isOpen, note: parsed.data.note },
    create: { date: parsed.data.date, isOpen: parsed.data.isOpen, note: parsed.data.note }
  });

  const monthISO = parsed.data.date.slice(0, 7);
  const statuses = await listForMonth(monthISO);
  return NextResponse.json({ ok: true, statuses });
}

export async function DELETE(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = DeleteBody.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  await prisma.shopDayStatus.delete({ where: { date: parsed.data.date } }).catch(() => null);
  const monthISO = parsed.data.date.slice(0, 7);
  const statuses = await listForMonth(monthISO);
  return NextResponse.json({ ok: true, statuses });
}

