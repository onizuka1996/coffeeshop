# เจริญพร COFFEE

เว็บร้านกาแฟพร้อมหน้าเว็บ + หลังบ้านแอดมิน (แก้ไขเมนู, รูป, แผนที่ Google Maps, ปฏิทินวันเปิด/ปิด)

## เริ่มใช้งาน

1) ติดตั้งแพ็กเกจ

```bash
npm install
```

2) ตั้งค่าไฟล์ `.env`

```bash
copy .env.example .env
```

3) สร้างฐานข้อมูล (SQLite) และ seed ข้อมูลเริ่มต้น

```bash
npm run db:push
npm run seed
```

4) รันโหมดพัฒนา

```bash
npm run dev
```

## เส้นทางสำคัญ

- หน้าเว็บ: `/`
- หลังบ้านแอดมิน: `/admin`

## หมายเหตุเรื่อง Google Maps

โปรเจกต์นี้ใช้การ “ฝังแผนที่ (Embed)” ด้วย URL ที่แก้ไขได้จากหลังบ้าน (ไม่ต้องใช้ API key)

## Deploy ไป Vercel

1) Push โปรเจกต์ขึ้น GitHub

2) Import โปรเจกต์ใน Vercel

3) ตั้งค่า Environment Variables ใน Vercel

- `DATABASE_URL`  
  - ถ้าใช้งานจริง แนะนำใช้ฐานข้อมูลภายนอก (เช่น Neon/Supabase/Postgres)
  - ค่า `file:./dev.db` เหมาะกับ local เท่านั้น
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_PASSWORD`
- `BLOB_READ_WRITE_TOKEN` (สำหรับอัปโหลดรูปบน Vercel Blob)

4) Deploy

### หมายเหตุสำคัญ

- ระบบอัปโหลดรูปถูกตั้งค่าให้:
  - ถ้ามี `BLOB_READ_WRITE_TOKEN` จะอัปโหลดไป Vercel Blob
  - ถ้าไม่มี จะ fallback บันทึกลง `public/uploads` (เหมาะกับ local dev)

