"use client";

import { useState } from "react";
import { Button, Input, Label, Textarea } from "@/components/ui";

export function SettingsForm({
  initial
}: {
  initial: {
    shopName: string;
    tagline: string;
    address: string;
    phone: string;
    heroImage: string;
    mapEmbedUrl: string;
    aboutHtml: string;
  };
}) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function onSave() {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setSaving(false);
    setMsg(data.ok ? "บันทึกแล้ว" : data.error ?? "บันทึกไม่สำเร็จ");
  }

  async function onUpload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
    if (data.ok && data.url) {
      set("heroImage", data.url);
      setMsg("อัปโหลดรูปแล้ว (อย่าลืมกดบันทึก)");
    } else {
      setMsg(data.error ?? "อัปโหลดไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label>ชื่อร้าน</Label>
          <Input value={form.shopName} onChange={(e) => set("shopName", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>คำโปรย</Label>
          <Input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label>ที่อยู่</Label>
          <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>เบอร์โทร</Label>
          <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>ลิงก์รูปหน้าปก</Label>
          <Input
            value={form.heroImage}
            onChange={(e) => set("heroImage", e.target.value)}
            placeholder="/uploads/xxx.jpg หรือ https://..."
          />
          <input
            type="file"
            accept="image/*"
            className="mt-2 block w-full text-sm"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onUpload(f);
            }}
          />
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label>Google Maps Embed URL</Label>
          <Input
            value={form.mapEmbedUrl}
            onChange={(e) => set("mapEmbedUrl", e.target.value)}
            placeholder="https://www.google.com/maps/embed?pb=..."
          />
          <div className="text-xs text-gray-500">
            วิธีเอา URL: Google Maps → แชร์ → ฝังแผนที่ (Embed) → คัดลอก src
          </div>
        </div>
        <div className="space-y-1 md:col-span-2">
          <Label>เกี่ยวกับร้าน (HTML)</Label>
          <Textarea
            value={form.aboutHtml}
            onChange={(e) => set("aboutHtml", e.target.value)}
            placeholder="<p>...</p>"
          />
        </div>
      </div>

      {msg ? (
        <div className="rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-sm text-coffee-900">
          {msg}
        </div>
      ) : null}

      <div className="flex gap-3">
        <Button onClick={onSave} disabled={saving}>
          {saving ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
        <a
          href="/admin/dashboard"
          className="inline-flex items-center justify-center rounded-xl bg-transparent px-4 py-2 text-sm font-semibold text-coffee-800 hover:bg-coffee-50"
        >
          กลับ
        </a>
      </div>
    </div>
  );
}

