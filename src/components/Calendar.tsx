"use client";

import { addDays, endOfMonth, format, getDay, startOfMonth } from "date-fns";
import { th } from "date-fns/locale";
import { clsx } from "clsx";
import { useMemo } from "react";

type DayStatus = { date: string; isOpen: boolean; note?: string };

function toDateKey(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export function Calendar({
  monthISO,
  statuses
}: {
  monthISO: string; // yyyy-MM
  statuses: DayStatus[];
}) {
  const { start, end, padStart } = useMemo(() => {
    const [y, m] = monthISO.split("-").map((x) => Number(x));
    const start = startOfMonth(new Date(y, m - 1, 1));
    const end = endOfMonth(start);
    const padStart = (getDay(start) + 6) % 7; // Monday first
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

  return (
    <div className="rounded-2xl border border-coffee-200 bg-white/70 p-4">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <div className="text-lg font-extrabold text-coffee-900">ปฏิทินวันเปิด/ปิดร้าน</div>
          <div className="text-sm text-gray-600">
            {format(start, "MMMM yyyy", { locale: th })}
          </div>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> เปิด
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> ปิด
          </span>
        </div>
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
          const isOpen = s ? s.isOpen : true;
          return (
            <div
              key={c.key}
              className={clsx(
                "h-16 rounded-xl border p-2",
                isOpen
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-rose-200 bg-rose-50/50"
              )}
              title={s?.note ?? ""}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-extrabold text-coffee-900">
                  {format(c.date, "d")}
                </div>
                <div
                  className={clsx(
                    "h-2 w-2 rounded-full",
                    isOpen ? "bg-emerald-500" : "bg-rose-500"
                  )}
                />
              </div>
              {s?.note ? (
                <div className="mt-1 line-clamp-2 text-left text-[11px] text-gray-600">
                  {s.note}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

