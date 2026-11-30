# Deploy `send-matches` (Windows / ใครไม่มี Supabase CLI ติดเครื่อง)

## ทำไม `npm run supabase:login` ไม่ได้

สคริปต์เดิมเรียกคำสั่ง `supabase` โดยตรง แต่เครื่องยังไม่ได้ติดตั้ง CLI → ตอนนี้ใช้ **`npx supabase`** แทน (รันจากโฟลเดอร์รากโปรเจกต์)

---

## ขั้นตอน (PowerShell)

เปิดเทอร์มินัลที่โฟลเดอร์ `new-resourcehub` (รากโปรเจกต์)

### 1) Login (เปิดเบราว์เซอร์ให้ล็อกอิน Supabase)

```powershell
npm run supabase:login
```

รอจนขึ้นว่า logged in

### 2) Link โปรเจกต์

```powershell
npm run supabase:link
```

- ถาม **Database password** → ใส่รหัสจาก Supabase Dashboard → **Project Settings → Database → Database password** (หรือ Reset ถ้าจำไม่ได้)
- ถ้าถาม access token ให้ไปสร้างที่ https://supabase.com/dashboard/account/tokens แล้ววาง

### 3) ตั้ง Secrets (ครั้งแรก)

```powershell
cd backend
npx supabase secrets set GMAIL_USER="อีเมล@gmail.com" GMAIL_APP_PASSWORD="รหัสแอป16ตัวติดกัน" --project-ref axaasphuaaadzjoffznj
```

หรือตั้งใน Dashboard → Edge Functions → Secrets

### 4) Deploy ฟังก์ชัน

```powershell
cd ..
npm run supabase:deploy:send-matches
```

ควรเห็นข้อความประมาณ `Deployed Functions send-matches`

---

## ทางเลือก: ไม่ใช้ CLI (Dashboard)

1. ติดตั้ง CLI ครั้งเดียว (ถ้าอยากใช้ terminal): https://supabase.com/docs/guides/cli/getting-started  
   หรือ `scoop install supabase` / `winget install Supabase.CLI`

2. หรือใช้ **Supabase Dashboard → Edge Functions → Deploy new function**  
   - ชื่อ: `send-matches`  
   - วางโค้ดจาก `backend/supabase/functions/send-matches/index.ts`  
   - ปิด **Enforce JWT** / Verify JWT  
   - (วิธีนี้ยุ่งกว่า เพราะโค้ดใช้ `npm:nodemailer` แบบ Deno — แนะนำ deploy ผ่าน CLI)

---

## เช็คหลัง deploy

```text
https://axaasphuaaadzjoffznj.supabase.co/functions/v1/send-matches
```

- ก่อน deploy: **404**
- หลัง deploy: เรียก OPTIONS/POST ไม่ควรเป็น 404