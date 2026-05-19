import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { Container, Card } from "@/components/ui";
import { Calendar } from "@/components/Calendar";
import { format } from "date-fns";

export default async function HomePage() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" }
  });
  const menu = await prisma.menuItem.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }]
  });

  const now = new Date();
  const monthISO = format(now, "yyyy-MM");
  const monthStart = `${monthISO}-01`;
  const statuses = await prisma.shopDayStatus.findMany({
    where: { date: { startsWith: monthISO } },
    orderBy: { date: "asc" }
  });

  const s = settings ?? {
    shopName: "เจริญพร COFFEE",
    tagline: "กาแฟดี บรรยากาศอบอุ่น",
    address: "",
    phone: "",
    mapEmbedUrl: "https://www.google.com/maps",
    heroImage: "/images/hero.jpg",
    aboutHtml: "<p>ยินดีต้อนรับสู่เจริญพร COFFEE</p>"
  };

  const groups = new Map<string, typeof menu>();
  for (const item of menu) {
    const key = item.category || "Menu";
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  return (
    <main className="min-h-screen">
      <div className="relative overflow-hidden border-b border-coffee-200/60 bg-gradient-to-b from-coffee-100/70 to-white">
        <Container className="py-10 md:py-14">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-coffee-200 bg-white/70 px-3 py-1 text-xs font-semibold text-coffee-800">
                ร้านกาแฟ & เบเกอรี่
              </div>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-coffee-900 md:text-5xl">
                {s.shopName}
              </h1>
              <p className="mt-3 max-w-prose text-base text-gray-700 md:text-lg">{s.tagline}</p>
              <div className="mt-6 flex flex-wrap gap-3 text-sm text-gray-700">
                <span className="rounded-xl bg-white/70 px-3 py-2">
                  <span className="font-semibold text-coffee-900">ที่อยู่:</span> {s.address}
                </span>
                {s.phone ? (
                  <span className="rounded-xl bg-white/70 px-3 py-2">
                    <span className="font-semibold text-coffee-900">โทร:</span> {s.phone}
                  </span>
                ) : null}
              </div>
              <div className="mt-6 text-sm">
                <a
                  href="/admin"
                  className="font-semibold text-coffee-700 underline decoration-coffee-300 underline-offset-4 hover:text-coffee-900"
                >
                  เข้าสู่ระบบแอดมิน
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 rounded-[32px] bg-coffee-200/30 blur-2xl" />
              <Card className="relative overflow-hidden">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={s.heroImage}
                    alt={s.shopName}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-black text-coffee-900">เมนู</h2>
                <p className="text-sm text-gray-600">ราคาเป็นเงินบาท (สามารถแก้ได้จากหลังบ้าน)</p>
              </div>
            </div>

            <div className="space-y-6">
              {Array.from(groups.entries()).map(([category, items]) => (
                <div key={category}>
                  <div className="mb-3 text-lg font-extrabold text-coffee-900">{category}</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((it) => (
                      <Card key={it.id} className="p-4">
                        <div className="flex gap-4">
                          <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-coffee-50">
                            {it.imageUrl ? (
                              <Image
                                src={it.imageUrl}
                                alt={it.name}
                                fill
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="truncate text-base font-extrabold text-coffee-900">
                                {it.name}
                              </div>
                              <div className="shrink-0 rounded-lg bg-coffee-50 px-2 py-1 text-sm font-extrabold text-coffee-900">
                                {it.priceBaht}฿
                              </div>
                            </div>
                            {it.description ? (
                              <div className="mt-1 line-clamp-2 text-sm text-gray-600">
                                {it.description}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
              {menu.length === 0 ? (
                <Card className="p-6 text-sm text-gray-600">
                  ยังไม่มีเมนู (เพิ่มได้ในหลังบ้าน)
                </Card>
              ) : null}
            </div>
          </section>

          <aside className="space-y-8">
            <section>
              <Card className="p-5">
                <div className="text-lg font-extrabold text-coffee-900">เกี่ยวกับร้าน</div>
                <div
                  className="prose prose-sm mt-2 max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: s.aboutHtml }}
                />
              </Card>
            </section>

            <section>
              <Calendar monthISO={monthISO} statuses={statuses} />
            </section>
          </aside>
        </div>
      </Container>

      <div className="border-t border-coffee-200/60 bg-white/70">
        <Container className="py-10">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <div>
              <h2 className="text-2xl font-black text-coffee-900">แผนที่</h2>
              <p className="mt-1 text-sm text-gray-600">
                สามารถแก้ไขลิงก์ฝังแผนที่ Google Maps ได้จากหลังบ้าน
              </p>
              <Card className="mt-4 overflow-hidden">
                <div className="aspect-[16/10] w-full">
                  <iframe
                    title="Google Map"
                    src={s.mapEmbedUrl}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <div className="text-lg font-extrabold text-coffee-900">ข้อมูลติดต่อ</div>
              <div className="mt-3 space-y-2 text-sm text-gray-700">
                <div>
                  <span className="font-semibold text-coffee-900">ที่อยู่:</span> {s.address}
                </div>
                {s.phone ? (
                  <div>
                    <span className="font-semibold text-coffee-900">โทร:</span> {s.phone}
                  </div>
                ) : null}
                <div className="text-xs text-gray-500">อัปเดตสถานะวันเปิด/ปิดได้ที่ /admin</div>
              </div>
            </Card>
          </div>
        </Container>
      </div>

      <footer className="py-8 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} {s.shopName}
      </footer>
    </main>
  );
}

