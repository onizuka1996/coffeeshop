import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui";

export default async function AdminDashboard() {
  const user = await requireAdmin();
  if (!user) redirect("/admin");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-3xl font-black text-coffee-900">หลังบ้านแอดมิน</div>
          <div className="text-sm text-gray-600">ล็อกอินด้วย: {user.email}</div>
        </div>
        <form action="/api/admin/logout" method="post">
          <button className="rounded-xl border border-coffee-200 bg-white px-4 py-2 text-sm font-semibold text-coffee-900 hover:bg-coffee-50">
            ออกจากระบบ
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <div className="text-lg font-extrabold text-coffee-900">ตั้งค่าเว็บ</div>
          <p className="mt-1 text-sm text-gray-600">
            ชื่อร้าน, คำโปรย, ที่อยู่, โทร, รูปหน้าปก, เกี่ยวกับร้าน, ลิงก์ Google Maps
          </p>
          <Link
            href="/admin/settings"
            className="mt-4 inline-flex rounded-xl bg-coffee-700 px-4 py-2 text-sm font-semibold text-white hover:bg-coffee-800"
          >
            ไปหน้าแก้ไข
          </Link>
        </Card>

        <Card className="p-6">
          <div className="text-lg font-extrabold text-coffee-900">เมนู</div>
          <p className="mt-1 text-sm text-gray-600">เพิ่ม/แก้ไข/ลบเมนู พร้อมอัปโหลดรูป</p>
          <Link
            href="/admin/menu"
            className="mt-4 inline-flex rounded-xl bg-coffee-700 px-4 py-2 text-sm font-semibold text-white hover:bg-coffee-800"
          >
            จัดการเมนู
          </Link>
        </Card>

        <Card className="p-6 md:col-span-2">
          <div className="text-lg font-extrabold text-coffee-900">ปฏิทินวันเปิด/ปิด</div>
          <p className="mt-1 text-sm text-gray-600">
            เลือกวันแล้วตั้ง “เปิด” หรือ “ปิด” พร้อมโน้ต เช่น ปิดปรับปรุง/หยุดนักขัตฤกษ์
          </p>
          <Link
            href="/admin/calendar"
            className="mt-4 inline-flex rounded-xl bg-coffee-700 px-4 py-2 text-sm font-semibold text-white hover:bg-coffee-800"
          >
            จัดการปฏิทิน
          </Link>
        </Card>
      </div>

      <div className="text-sm">
        <Link
          href="/"
          className="font-semibold text-coffee-700 underline decoration-coffee-300 underline-offset-4 hover:text-coffee-900"
        >
          กลับหน้าเว็บ
        </Link>
      </div>
    </div>
  );
}

