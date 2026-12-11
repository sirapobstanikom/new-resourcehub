# Deploy `send-matches` (Windows / ใครไม่มี Supabase CLI ติดเครื่อง)

## ทำไม `npm run supabase:login` ไม่ได้

สคริปต์เดิมเรียกคำสั่ง `supabase` โดยตรง แต่เครื่องยังไม่ได้ติดตั้ง CLI → ตอนนี้ใช้ **`npx supabase`** แทน (รันจากโฟลเดอร์รากโปรเจกต์)

## `Error: spawn UNKNOWN` หรือ Device Guard บล็อก `supabase.exe`

บางเครื่อง Windows (โรงเรียน/องค์กร) เปิด **Application Control / Device Guard** แล้วไม่ให้รัน `supabase.exe` จาก `npx` หรือจาก GitHub Releases

ลองรันใน PowerShell:

```powershell
& "$env:LOCALAPPDATA\npm-cache\_npx\*\node_modules\@supabase\cli-windows-x64\bin\supabase.exe" --version
```

ถ้าเห็นข้อความประมาณ **An Application Control policy has blocked this file** หรือ **blocked by your organization's Device Guard policy** — **บนเครื่องนี้ deploy ผ่าน CLI ไม่ได้** จนกว่า IT จะอนุญาตไฟล์ หรือคุณใช้วิธีด้านล่างแทน:

1. **Deploy จากเครื่องอื่น** (บ้าน / โน้ตบุ๊กส่วนตัว) ที่รัน `npm run supabase:deploy:send-matches` ได้ — ใช้ token เดียวกันจาก [Account tokens](https://supabase.com/dashboard/account/tokens)
2. **GitHub Actions** (runner บน cloud ไม่โดน policy เครื่องคุณ) — เก็บ `SUPABASE_ACCESS_TOKEN` ใน repo secrets แล้ว deploy ตอน push
3. **Dashboard** (ด้านล่าง) — อัปเดตโค้ดฟังก์ชันด้วยมือ

`spawn UNKNOWN` ใน Node มักเป็นอาการเดียวกัน (Windows ปฏิเสธการรัน binary ก่อนที่ CLI จะทำงาน)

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