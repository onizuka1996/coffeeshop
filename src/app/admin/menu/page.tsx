import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { MenuManager } from "./ui/MenuManager";

export default async function AdminMenuPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin");

  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }]
  });

  return (
    <div className="space-y-5">
      <div>
        <div className="text-2xl font-black text-coffee-900">จัดการเมนู</div>
        <div className="text-sm text-gray-600">เพิ่ม/แก้ไข/ปิดการแสดงผลเมนู</div>
      </div>

      <Card className="p-6">
        <MenuManager initialItems={items} />
      </Card>
    </div>
  );
}

