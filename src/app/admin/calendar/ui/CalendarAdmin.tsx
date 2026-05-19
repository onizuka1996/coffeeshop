"use client";

import { useMemo, useState } from "react";
import { addDays, endOfMonth, format, getDay, startOfMonth } from "date-fns";
import { th } from "date-fns/locale";
import { clsx } from "clsx";
import { Button, Input, Label } from "@/components/ui";

type DayStatus = { date: string; isOpen: boolean; note: string };

function toDateKey(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export function CalendarAdmin({
  initialMonthISO,
  initialStatuses
}: {
  initialMonthISO: string;
  initialStatuses: DayStatus[];
}) {
  const [monthISO] = useState(initialMonthISO);
  const [statuses, setStatuses] = useState<DayStatus[]>(initialStatuses);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { start, end, padStart } = useMemo(() => {
    const [y, m] = monthISO.split("-").map((x) => Number(x));
    const start = startOfMonth(new Date(y, m - 1, 1));
    const end = endOfMonth(start);
    const padStart = (getDay(start) + 6) % 7;
    return { start, end, padStart };
  }, [monthISO]);

  const map = useMemo(() => {
    const m = new Map<string, DayStatus>();
    for (const s of statuses) m.set(s.date, s);
    return m;
  }, [statuses]);

  const cells: { key: string; date?: Date }[] = [];
  for (let i = 0; i < padStart; i++) cells.push({ key: `pad-${i}` });
  for (let d = start; d <= end; d = addDays(d, 1)) cells.push({ key: toDateKey(d), date: d });

  function pick(dateKey: string) {
    setSelected(dateKey);
    const s = map.get(dateKey);
    setIsOpen(s ? s.isOpen : true);
    setNote(s ? s.note : "");
    setMsg(null);
  }

  async function save() {
    if (!selected) return;
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date: selected, isOpen, note })
    });
    const data = (await res.json()) as { ok: boolean; error?: string; statuses?: DayStatus[] };
    setSaving(false);
    if (!data.ok) {
      setMsg(data.error ?? "บันทึกไม่สำเร็จ");
      return;
    }
    if (data.statuses) setStatuses(data.statuses);
    setMsg("บันทึกแล้ว");
  }

  async function clear() {
    if (!selected) return;
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/calendar", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date: selected })
    });
    const data = (await res.json()) as { ok: boolean; error?: string; statuses?: DayStatus[] };
    setSaving(false);
    if (!data.ok) {
      setMsg(data.error ?? "ลบไม่สำเร็จ");
      return;
    }
    if (data.statuses) setStatuses(data.statuses);
    setIsOpen(true);
    setNote("");
    setMsg("ล้างค่าแล้ว (กลับเป็นค่าเริ่มต้น: เปิด)");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="mb-3">
          <div className="text-lg font-extrabold text-coffee-900">
            {format(start, "MMMM yyyy", { locale: th })}
          </div>
          <div className="text-sm text-gray-600">คลิกวันที่เพื่อแก้ไข</div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-gray-600">
          {["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-2">
          {cells.map((c) => {
            if (!c.date) return <div key={c.key} className="h-16" />;
            const k = toDateKey(c.date);
            const s = map.get(k);
            const open = s ? s.isOpen : true;
            const active = selected === k;
            return (
              <button
                type="button"
                key={c.key}
                onClick={() => pick(k)}
                className={clsx(
                  "h-16 rounded-xl border p-2 text-left transition",
                  open
                    ? "border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50"
                    : "border-rose-200 bg-rose-50/50 hover:bg-rose-50",
                  active && "ring-4 ring-coffee-300"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-extrabold text-coffee-900">{format(c.date, "d")}</div>
                  <div className={clsx("h-2 w-2 rounded-full", open ? "bg-emerald-500" : "bg-rose-500")} />
                </div>
                {s?.note ? (
                  <div className="mt-1 line-clamp-2 text-[11px] text-gray-600">{s.note}</div>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-coffee-200 bg-white/70 p-5">
        <div className="text-lg font-extrabold text-coffee-900">แก้ไขวันที่</div>
        <div className="mt-1 text-sm text-gray-600">
          {selected ? selected : "ยังไม่ได้เลือกวันที่"}
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              className={clsx(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-semibold",
                isOpen ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-coffee-200 bg-white text-gray-700"
              )}
              onClick={() => setIsOpen(true)}
              disabled={!selected}
            >
              เปิด
            </button>
            <button
              type="button"
              className={clsx(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-semibold",
                !isOpen ? "border-rose-300 bg-rose-50 text-rose-800" : "border-coffee-200 bg-white text-gray-700"
              )}
              onClick={() => setIsOpen(false)}
              disabled={!selected}
            >
              ปิด
            </button>
          </div>

          <div className="space-y-1">
            <Label>โน้ต</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} disabled={!selected} placeholder="เช่น ปิดปรับปรุง" />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={save} disabled={!selected || saving}>
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
            <button
              type="button"
              onClick={clear}
              disabled={!selected || saving}
              className="rounded-xl border border-coffee-200 bg-white px-4 py-2 text-sm font-semibold text-coffee-900 hover:bg-coffee-50 disabled:opacity-60"
            >
              ล้างค่า (กลับเป็นเปิด)
            </button>
            <a
              href="/admin/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-transparent px-4 py-2 text-sm font-semibold text-coffee-800 hover:bg-coffee-50"
            >
              กลับ
            </a>
          </div>

          {msg ? (
            <div className="rounded-xl border border-coffee-200 bg-coffee-50 px-3 py-2 text-sm text-coffee-900">
              {msg}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

