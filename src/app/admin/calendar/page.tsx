import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { CalendarAdmin } from "./ui/CalendarAdmin";
import { format } from "date-fns";

export default async function AdminCalendarPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin");

  const monthISO = format(new Date(), "yyyy-MM");
  const statuses = await prisma.shopDayStatus.findMany({
    where: { date: { startsWith: monthISO } },
    orderBy: { date: "asc" }
  });

  return (
    <div className="space-y-5">
      <div>
        <div className="text-2xl font-black text-coffee-900">ปฏิทินวันเปิด/ปิด</div>
        <div className="text-sm text-gray-600">ตั้งสถานะรายวัน (ค่าเริ่มต้นคือ “เปิด”)</div>
      </div>
      <Card className="p-6">
        <CalendarAdmin initialMonthISO={monthISO} initialStatuses={statuses} />
      </Card>
    </div>
  );
}

