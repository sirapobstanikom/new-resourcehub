# send-matches (Secret Match / random-gift)

Edge Function สุ่มคู่ของขวัญและส่งอีเมลเมื่อครบ 16 คน

## Deploy (จำเป็น — ต้องปิด JWT verify)

จาก root โปรเจกต์:

```bash
npm run supabase:login
npm run supabase:link
```

Deploy เฉพาะฟังก์ชันนี้:

```bash
cd backend
supabase functions deploy send-matches --no-verify-jwt
```

หรือ deploy ชุดเต็ม:

```bash
npm run supabase:deploy
```

## Secrets (Supabase → Edge Functions → Secrets)

- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `SEND_DELAY_MS` (ไม่บังคับ, ค่าเริ่มต้น `1500` — หน่วงมิลลิวินาทีระหว่างแต่ละฉบับ)

( `SUPABASE_URL` และ `SUPABASE_SERVICE_ROLE_KEY` มีให้โดย Supabase อยู่แล้ว)

## อาการ CORS บนเว็บจริง

`blocked by CORS ... preflight ... not HTTP ok` มักเกิดจาก:

1. **ยังไม่ deploy** ฟังก์ชัน หรือ deploy โดยไม่มี `--no-verify-jwt`
2. ฟังก์ชัน **boot error** (ดู Logs ใน Dashboard)

หลัง deploy ทดสอบ:

```bash
curl -i -X OPTIONS "https://YOUR_PROJECT.supabase.co/functions/v1/send-matches" \
  -H "Origin: https://minddojobusiness.com" \
  -H "Access-Control-Request-Method: POST"
```

ควรได้ `HTTP/1.1 200` และมี header `access-control-allow-origin`