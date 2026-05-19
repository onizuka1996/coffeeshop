import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const CreateBody = z.object({
  action: z.literal("create"),
  item: z.object({
    name: z.string().min(1),
    description: z.string().optional().default(""),
    priceBaht: z.number().int().nonnegative(),
    category: z.string().optional().default("Coffee"),
    imageUrl: z.string().optional().default(""),
    isActive: z.boolean().optional().default(true),
    sortOrder: z.number().int().optional().default(0)
  })
});

const UpdateBody = z.object({
  action: z.literal("update"),
  id: z.string().min(1),
  patch: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    priceBaht: z.number().int().nonnegative().optional(),
    category: z.string().optional(),
    imageUrl: z.string().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional()
  })
});

export async function GET() {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }]
  });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const type = z.object({ action: z.string() }).safeParse(json);
  if (!type.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  if (type.data.action === "create") {
    const parsed = CreateBody.safeParse(json);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
    await prisma.menuItem.create({ data: parsed.data.item });
    return NextResponse.json({ ok: true });
  }

  if (type.data.action === "update") {
    const parsed = UpdateBody.safeParse(json);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
    await prisma.menuItem.update({ where: { id: parsed.data.id }, data: parsed.data.patch });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "ไม่รองรับคำสั่ง" }, { status: 400 });
}

