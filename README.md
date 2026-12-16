# MindDoJo Resource Hub

โครงสร้างโปรเจกต์แยกเป็น:

| โฟลเดอร์ | คำอธิบาย |
|-----------|----------|
| **`frontend/`** | แอป Vite + React (UI) |
| **`backend/`** | Supabase Edge Functions (`backend/supabase/`) |

## ติดตั้งและรัน frontend

```bash
npm install
npm run dev
```

เปิดที่ `http://localhost:3000` (ตามที่ตั้งใน `frontend/vite.config.ts`)

## Build

```bash
npm run build
```

ผลลัพธ์อยู่ที่ `frontend/dist`

## Supabase (Edge Functions)

จากรากโปรเจกต์:

```bash
npm run supabase:link
npm run supabase:deploy
```

รายละเอียดเพิ่มเติมดูที่ `backend/README.md`

## ฝังในเว็บ minddojo.co.th (iframe)

เว็บนี้เปิดให้ฝังได้จาก `minddojo.co.th` / `www.minddojo.co.th` / ซับโดเมน `*.minddojo.co.th` (ตั้ง `Content-Security-Policy: frame-ancestors` ใน `vercel.json`)

ตัวอย่างฝังในหน้า minddojo.co.th:

```html
<iframe
  src="https://www.minddojo.co.th/?embed=1"
  title="MindDoJo Resource Hub"
  style="width:100%;min-height:80vh;border:0;border-radius:12px;"
  loading="lazy"
  allow="clipboard-write; fullscreen"
  referrerpolicy="strict-origin-when-cross-origin"
></iframe>
```

- โดเมน: `https://www.minddojo.co.th` (หรือ `https://minddojo.co.th`)
- ใส่ `?embed=1` เพื่อเปิดโหมดฝัง (คลาส `md-embedded`)
- ฝังหน้าย่อยได้ เช่น `https://www.minddojo.co.th/assessment/disc?embed=1`
- หลังแก้ headers ต้อง **deploy ใหม่** ถึงจะฝังบน production ได้

## หมายเหตุ

- ไฟล์ `.env` แนะนำวางที่ **ราก repo** (ตั้งค่าใน `frontend/vite.config.ts` แล้ว) — ดู `frontend/README.md` ถ้าต้องการใช้เฉพาะ `frontend/.env`
- สคริปต์ `scripts/fix-image-urls.cjs` อ้างอิง `frontend/constants.tsx`
