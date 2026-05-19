"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Button, Input, Label, Textarea } from "@/components/ui";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  priceBaht: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
};

const empty: Omit<MenuItem, "id"> = {
  name: "",
  description: "",
  priceBaht: 60,
  category: "Coffee",
  imageUrl: "",
  isActive: true,
  sortOrder: 0
};

export function MenuManager({ initialItems }: { initialItems: MenuItem[] }) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [draft, setDraft] = useState<Omit<MenuItem, "id">>(empty);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const categories = useMemo(() => {
    const s = new Set<string>();
    for (const it of items) s.add(it.category || "Menu");
    return Array.from(s.values()).sort();
  }, [items]);

  async function refresh() {
    const res = await fetch("/api/admin/menu");
    const data = (await res.json()) as { ok: boolean; items?: MenuItem[] };
    if (data.ok && data.items) setItems(data.items);
  }

  async function upload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
    if (!data.ok || !data.url) {
      setMsg(data.error ?? "อัปโหลดไม่สำเร็จ");
      return;
    }
    setDraft((p) => ({ ...p, imageUrl: data.url! }));
    setMsg("อัปโหลดรูปแล้ว");
  }

  async function create() {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "create", item: draft })
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setSaving(false);
    if (!data.ok) {
      setMsg(data.error ?? "บันทึกไม่สำเร็จ");
      return;
    }
    setDraft(empty);
    await refresh();
    setMsg("เพิ่มเมนูแล้ว");
  }

  async function update(id: string, patch: Partial<MenuItem>) {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "update", id, patch })
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setSaving(false);
    if (!data.ok) setMsg(data.error ?? "อัปเดตไม่สำเร็จ");
    else {
      await refresh();
      setMsg("อัปเดตแล้ว");
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-coffee-200 bg-white/70 p-5">
        <div className="text-lg font-extrabold text-coffee-900">เพิ่มเมนูใหม่</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <Label>ชื่อเมนู</Label>
            <Input value={draft.name} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>หมวดหมู่</Label>
            <Input
              list="cat"
              value={draft.category}
              onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
            />
            <datalist id="cat">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="space-y-1">
            <Label>ราคา (บาท)</Label>
            <Input
              type="number"
              value={draft.priceBaht}
              onChange={(e) => setDraft((p) => ({ ...p, priceBaht: Number(e.target.value) }))}
            />
          </div>
          <div className="space-y-1">
            <Label>ลำดับแสดงผล</Label>
            <Input
              type="number"
              value={draft.sortOrder}
              onChange={(e) => setDraft((p) => ({ ...p, sortOrder: Number(e.target.value) }))}
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>คำอธิบาย</Label>
            <Textarea
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label>รูป (URL หรืออัปโหลด)</Label>
            <Input
              value={draft.imageUrl}
              onChange={(e) => setDraft((p) => ({ ...p, imageUrl: e.target.value }))}
              placeholder="/uploads/xxx.jpg หรือ https://..."
            />
            <input
              type="file"
              accept="image/*"
              className="mt-2 block w-full text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
              }}
            />
            {draft.imageUrl ? (
              <div className="mt-2 flex items-center gap-3">
                <div className="relative h-14 w-14 overflow-hidden rounded-xl bg-coffee-50">
                  <Image src={draft.imageUrl} alt="preview" fill className="object-cover" />
                </div>
                <div className="text-xs text-gray-500">พรีวิวรูป</div>
              </div>
            ) : null}
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <Button onClick={create} disabled={saving || !draft.name.trim()}>
            {saving ? "กำลังบันทึก..." : "เพิ่มเมนู"}
          </Button>
          <a
            href="/admin/dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-transparent px-4 py-2 text-sm font-semibold text-coffee-800 hover:bg-coffee-50"
          >
            กลับ
          </a>
        </div>
        {msg ? (
          <div className="mt-4 rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-sm text-coffee-900">
            {msg}
          </div>
        ) : null}
      </div>

      <div>
        <div className="mb-3 text-lg font-extrabold text-coffee-900">รายการเมนู</div>
        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.id} className="rounded-2xl border border-coffee-200 bg-white/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-coffee-50">
                    {it.imageUrl ? <Image src={it.imageUrl} alt={it.name} fill className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-base font-extrabold text-coffee-900">{it.name}</div>
                    <div className="text-sm text-gray-600">{it.description}</div>
                    <div className="mt-1 text-xs text-gray-500">
                      หมวด: {it.category} • ลำดับ: {it.sortOrder}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    className="w-28"
                    type="number"
                    defaultValue={it.priceBaht}
                    onBlur={(e) => void update(it.id, { priceBaht: Number(e.target.value) })}
                  />
                  <button
                    className="rounded-xl border border-coffee-200 bg-white px-3 py-2 text-sm font-semibold text-coffee-900 hover:bg-coffee-50"
                    onClick={() => void update(it.id, { isActive: !it.isActive })}
                  >
                    {it.isActive ? "ซ่อน" : "แสดง"}
                  </button>
                  <button
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                    onClick={() => void update(it.id, { isActive: false })}
                  >
                    ปิดใช้งาน
                  </button>
                </div>
              </div>
            </div>
          ))}
          {items.length === 0 ? (
            <div className="rounded-2xl border border-coffee-200 bg-white/70 p-6 text-sm text-gray-600">
              ยังไม่มีเมนู
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

