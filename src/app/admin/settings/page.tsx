import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { SettingsForm } from "./ui/SettingsForm";

export default async function AdminSettingsPage() {
  const user = await requireAdmin();
  if (!user) redirect("/admin");

  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });

  return (
    <div className="space-y-5">
      <div>
        <div className="text-2xl font-black text-coffee-900">ตั้งค่าเว็บ</div>
        <div className="text-sm text-gray-600">แก้ไขส่วนสำคัญบนหน้าเว็บ</div>
      </div>

      <Card className="p-6">
        <SettingsForm
          initial={{
            shopName: settings?.shopName ?? "เจริญพร COFFEE",
            tagline: settings?.tagline ?? "",
            address: settings?.address ?? "",
            phone: settings?.phone ?? "",
            heroImage: settings?.heroImage ?? "",
            mapEmbedUrl: settings?.mapEmbedUrl ?? "",
            aboutHtml: settings?.aboutHtml ?? ""
          }}
        />
      </Card>
    </div>
  );
}

