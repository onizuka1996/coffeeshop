import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@charoenporn.local";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe1234!";

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      shopName: "เจริญพร COFFEE",
      tagline: "กาแฟดี บรรยากาศอบอุ่น",
      address: "กรุณาใส่ที่อยู่ร้านในหลังบ้าน",
      phone: "",
      mapEmbedUrl: "https://www.google.com/maps?q=Chon%20Buri&output=embed",
      heroImage: "/images/hero.svg",
      aboutHtml:
        "<p><strong>เจริญพร COFFEE</strong> ร้านกาแฟเล็กๆ ที่ตั้งใจคัดเมล็ดและชงทุกแก้วด้วยความใส่ใจ</p>"
    }
  });

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash }
  });

  const existing = await prisma.menuItem.count();
  if (existing === 0) {
    await prisma.menuItem.createMany({
      data: [
        {
          name: "Americano",
          description: "กาแฟดำ กลิ่นหอม สดชื่น",
          priceBaht: 60,
          category: "Coffee",
          sortOrder: 1
        },
        {
          name: "Latte",
          description: "นมเนียนนุ่ม เข้ากับเอสเปรสโซ่",
          priceBaht: 70,
          category: "Coffee",
          sortOrder: 2
        },
        {
          name: "Cocoa",
          description: "โกโก้เข้มข้น หวานกำลังดี",
          priceBaht: 75,
          category: "Non-coffee",
          sortOrder: 3
        }
      ]
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

