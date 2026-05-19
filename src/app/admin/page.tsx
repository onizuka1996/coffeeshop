import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui";
import { LoginForm } from "./ui/LoginForm";

export default async function AdminEntry() {
  const user = await requireAdmin();
  if (user) redirect("/admin/dashboard");

  return (
    <Card className="mx-auto max-w-md p-6">
      <div className="text-2xl font-black text-coffee-900">แอดมิน</div>
      <p className="mt-1 text-sm text-gray-600">เข้าสู่ระบบเพื่อแก้ไขหน้าเว็บ</p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </Card>
  );
}

