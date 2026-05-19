import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ ok: false, error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });

  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "ไม่พบไฟล์" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ ok: false, error: "รองรับเฉพาะไฟล์รูปภาพ" }, { status: 400 });
  }

  const ext = (() => {
    const name = file.name || "";
    const dot = name.lastIndexOf(".");
    if (dot >= 0) return name.slice(dot).toLowerCase().replace(/[^.\w]/g, "");
    if (file.type === "image/png") return ".png";
    if (file.type === "image/jpeg") return ".jpg";
    if (file.type === "image/webp") return ".webp";
    return "";
  })();

  const bytes = new Uint8Array(await file.arrayBuffer());
  const filename = `${Date.now()}-${randomUUID()}${ext}`;

  // Vercel production: persist uploads on Vercel Blob storage.
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${filename}`, bytes, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType: file.type || undefined
    });
    return NextResponse.json({ ok: true, url: blob.url });
  }

  // Local development fallback: save under /public/uploads.
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), bytes);

  return NextResponse.json({ ok: true, url: `/uploads/${filename}` });
}

