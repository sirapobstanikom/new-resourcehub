import React, { useEffect, useState } from "react";

/* ------------------------------------------------------------------ *
 * RoundRoleViewer.jsx
 * ไฟล์คอมโพแนนเดียว (single-file component)
 * - แบ่งเป็น 4 Round × 3 Role (ปลดล็อกทีละรอบ)
 * - กด "เลือกบทนี้" → เปิดหน้าอ่านรายละเอียดทันที (1 ขั้นตอน)
 * - เปิดบทที่เล่น 1 บทในรอบปัจจุบัน → กด "เสร็จรอบนี้" → ปลดล็อกและไปรอบถัดไป
 * - ข้อมูลทั้ง 4 รอบมาจากเอกสาร Role A / B / C (EN-TH)
 * ------------------------------------------------------------------ */

const b = (th, en) => ({ th, en });
const L = (v, lang) => (Array.isArray(v) ? v : v?.[lang] ?? v?.th ?? "");

/* ข้อความฉบับเต็มที่สกัดจาก PDF ทั้ง 7 หน้า (EN หน้า 1-3 / TH หน้า 4-7) */
const PDF_TEXT = {
  "A": {
    "en": "                                                Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ROLE A · QUALITY\r\n  Round 1 · plant version · The first-piece check\r\n  You play: Process Quality Engineer\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nExtrusion Line 2 makes the tread strips that go onto green tyres before curing. Each\r\nstrip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow\r\nis not seen at extrusion — it is only caught hours later, when the tyre comes out of the\r\ncuring press. By then the tyre is finished and has to be quarantined, re-inspected or\r\nscrapped.\r\nDay shift runs a first-piece width check at every start-up: three measurements on the\r\nfirst strips, logged on the line tablet. Night shift does not run it consistently. Since July\r\nthe night crew on Line 2 has been three operators short — eleven people doing the\r\nwork of fourteen — and start-up is the busiest half hour of the shift.\r\nTwice in the last three weeks, strips made in the first 40 minutes of the night shift\r\ndrifted out of tolerance. Quality traced both events to night-shift start-ups. The Process\r\nQuality Engineer now wants the night shift to run the check — and has no authority\r\nover the night crew.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n July                        Three night-shift operators leave Line 2 and are not replaced. The\r\n                             crew drops from 14 to 11.\r\n Three weeks ago             First drift: strips from the first 40 minutes of the night shift run out of\r\n                             width. Caught at curing.\r\n Last week                   Second drift, same pattern, same time of night. In total 410 green\r\n                             tyres quarantined, 96 scrapped.\r\n Last Friday                 The weekly quality review shows a slide — “Night shift: 2 drift events”\r\n                             — in red, in front of Arun's manager. Nobody from Quality spoke to\r\n                             Arun first.\r\n Today, 21:30                The Process Quality Engineer meets Arun in the Line 2 office, before\r\n                             the night shift starts.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                                             Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                      THE NUMBER\r\n\r\n Drift events, last three months           Day shift 0 · Night shift 2 (both in the last three weeks)\r\n Tyres affected                            410 quarantined · 96 scrapped\r\n Cost so far (scrap + re-inspection)       about THB 290,000\r\n When the drift happens                    in the first 40 minutes after start-up\r\n Night crew on Line 2                      11 of 14 since July\r\n Night-shift target                        1,150 strips a shift — running 4% behind\r\n The check Quality wants                   4 minutes · 3 measurements · logged on the tablet\r\n\r\n\r\n The meeting\r\n Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his\r\n start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too\r\n — he came in early to check the line.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are the Process Quality Engineer. You work days, you see the SPC and scrap data,\r\nand you presented the drift numbers at last Friday's quality review. You have no\r\nauthority over the night crew — the check only happens if the night shift chooses to\r\nrun it.\r\nWho will be in the room\r\nArun · Night-shift Supervisor, Extrusion Line 2 — and, in a group of three, Somchai ·\r\nLead Operator, Night Shift, Line 2.\r\n\r\n What you want them to agree to\r\n Night shift runs a four-minute first-piece width check — three measurements, logged\r\n on the line tablet — at every start-up and after every compound change, from next\r\n Monday.\r\n\r\n\r\n\r\nWhat you know\r\n ▪ Day shift: zero drift events in three months. Night shift: two in three weeks.\r\n ▪ Scrap and re-inspection so far: about THB 290,000.\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      2\r\n\n                                              Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\n ▪ Both drifts happened in the first 40 minutes after start-up.\r\nWhat you can do for them\r\n ▪ You will be on the line for the first two night start-ups.\r\n ▪ A pre-filled tablet form — no paper.\r\n ▪ Credit to the night shift in the weekly quality review.\r\nWhat you will not give up\r\nThe check after a compound change. That is when the drift happens.\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet A in your workbook (pages 25–26). Write the\r\n    actual words you will say.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. The other side will say no at least twice, with real reasons. That is the exercise, not a\r\n    failure — keep listening and asking.\r\n4. Afterwards: the other side gives you feedback on Sheet B. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                                               Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท A · QUALITY\r\n  รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์\r\n  คุณเล่นเป็น: วิศวกรคุณภาพกระบวนการ\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก\r\nยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี\r\nใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง\r\nตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง\r\nกะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว\r\nบันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์\r\n2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น\r\nที่สุดของกะ\r\nใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2\r\nครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ\r\nกระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      4\r\n\n                                               Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                  เกิดอะไรขึ้น\r\n\r\n กรกฎาคม                  พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14\r\n                          คนเหลือ 11 คน\r\n\r\n 3 สัปดาห์ก่อน            ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน\r\n                          ค่า ตรวจพบตอนอบ\r\n\r\n สัปดาห์ที่แล้ว           หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น\r\n                          และทิ้ง 96 เส้น\r\n\r\n วันศุกร์ที่แล้ว          ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2\r\n                          ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย\r\n                          กับอรุณก่อน\r\n\r\n วันนี้ 21:30 น.          วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                      ตัวเลข\r\n\r\n ความกว้างหลุด ใน 3 เดือนที่ผ่าน             กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)\r\n มา\r\n\r\n ยางที่ได้รับผลกระทบ                         กักไว้ 410 เส้น · ทิ้ง 96 เส้น\r\n\r\n ค่าเสียหายจนถึงตอนนี้ (ของเสีย +            ประมาณ 290,000 บาท\r\n ตรวจซ้ำ)\r\n\r\n ความกว้างหลุดตอนไหน                         ใน 40 นาทีแรกหลังเริ่มเดินไลน์\r\n\r\n คนกะดึกไลน์ 2                               11 จาก 14 คน ตั้งแต่กรกฎาคม\r\n\r\n เป้ากะดึก                                   1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%\r\n\r\n การวัดที่ Quality ต้องการ                   4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน\r\n เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา\r\n มาก่อนเวลาเพื่อเช็กไลน์\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                                              Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือวิศวกรคุณภาพกระบวนการ ทำงานกะเช้า เห็นข้อมูล SPC และของเสีย และเป็น\r\nคนนำเสนอตัวเลขเรื่องความกว้างหลุดในที่ประชุมวันศุกร์ที่แล้ว คุณไม่มีอำนาจสั่งทีมกะ\r\nดึก การวัดจะเกิดขึ้นก็ต่อเมื่อกะดึกเลือกที่จะทำเอง\r\nใครจะอยู่ในห้อง\r\nอรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้า\r\nพนักงาน กะดึก ไลน์ 2 อยู่ด้วย\r\n\r\n สิ่งที่คุณอยากให้เขาตกลง\r\n\r\n ให้กะดึกวัดความกว้างชิ้นแรก (ใช้เวลา 4 นาที วัด 3 จุด บันทึกในแท็บเล็ตที่ไลน์) ทุกครั้ง\r\n ที่เริ่มเดินไลน์ และทุกครั้งที่เปลี่ยนคอมปาวด์ เริ่มวันจันทร์หน้า\r\n\r\n\r\n\r\nสิ่งที่คุณรู้\r\n ▪ กะเช้า ไม่มีปัญหาความกว้างเลยใน เดือน กะดึก เกิด ครั้งใน สัปดาห์\r\n                :                                     3                      :        2              3\r\n ▪ ค่าของเสียและการตรวจซ้ำจนถึงตอนนี้ ประมาณ บาท                             290,000\r\n ▪ ทั้งสองครั้งเกิดภายใน นาทีแรกหลังเริ่มเดินไลน์\r\n                                 40\r\n\r\nสิ่งที่คุณทำให้เขาได้\r\n ▪ คุณจะไปอยู่ที่ไลน์ด้วยในการเริ่มเดินไลน์กะดึก ครั้งแรก               2\r\n ▪ แบบฟอร์มในแท็บเล็ตที่กรอกข้อมูลพื้นฐานไว้ให้แล้ว ไม่ต้องใช้กระดาษ\r\n ▪ ให้เครดิตกะดึกในที่ประชุมคุณภาพประจำสัปดาห์\r\nสิ่งที่คุณจะไม่ยอมถอย\r\nการวัดหลังเปลี่ยนคอมปาวด์ เพราะช่วงนั้นแหละที่ความกว้างหลุด\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 25–26) เขียนคำที่คุณจะ\r\n     พูดจริง ๆ\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                                         Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้\r\n   ฟังและถามต่อไป\r\n4. หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู\r\n   ตัวอย่างคำตอบ\r\n\r\n\r\n\r\n\r\n                       Designed by Thepparith (Teejay) Senamngern · MindDojo |      7\r\n\n"
  },
  "B": {
    "en": "                                Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ROLE B · THE PERSON WHO DECIDES\r\n  Round 1 · plant version · The first-piece check\r\n  You play: Arun · Night-shift Supervisor, Extrusion Line 2\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nExtrusion Line 2 makes the tread strips that go onto green tyres before curing. Each\r\nstrip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow\r\nis not seen at extrusion — it is only caught hours later, when the tyre comes out of the\r\ncuring press. By then the tyre is finished and has to be quarantined, re-inspected or\r\nscrapped.\r\nDay shift runs a first-piece width check at every start-up: three measurements on the\r\nfirst strips, logged on the line tablet. Night shift does not run it consistently. Since July\r\nthe night crew on Line 2 has been three operators short — eleven people doing the\r\nwork of fourteen — and start-up is the busiest half hour of the shift.\r\nTwice in the last three weeks, strips made in the first 40 minutes of the night shift\r\ndrifted out of tolerance. Quality traced both events to night-shift start-ups. The Process\r\nQuality Engineer now wants the night shift to run the check — and has no authority\r\nover the night crew.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n July                        Three night-shift operators leave Line 2 and are not replaced. The\r\n                             crew drops from 14 to 11.\r\n Three weeks ago             First drift: strips from the first 40 minutes of the night shift run out of\r\n                             width. Caught at curing.\r\n Last week                   Second drift, same pattern, same time of night. In total 410 green\r\n                             tyres quarantined, 96 scrapped.\r\n Last Friday                 The weekly quality review shows a slide — “Night shift: 2 drift events”\r\n                             — in red, in front of Arun's manager. Nobody from Quality spoke to\r\n                             Arun first.\r\n Today, 21:30                The Process Quality Engineer meets Arun in the Line 2 office, before\r\n                             the night shift starts.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                             Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                       THE NUMBER\r\n\r\n Drift events, last three months            Day shift 0 · Night shift 2 (both in the last three weeks)\r\n Tyres affected                             410 quarantined · 96 scrapped\r\n Cost so far (scrap + re-inspection)        about THB 290,000\r\n When the drift happens                     in the first 40 minutes after start-up\r\n Night crew on Line 2                       11 of 14 since July\r\n Night-shift target                         1,150 strips a shift — running 4% behind\r\n The check Quality wants                    4 minutes · 3 measurements · logged on the tablet\r\n\r\n\r\n The meeting\r\n Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his\r\n start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too\r\n — he came in early to check the line.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are Arun, Night-shift Supervisor on Extrusion Line 2. Fifteen years on the shop\r\nfloor, the last four as supervisor. Your crew respect you because you protect them. You\r\nare judged on output — and you have been three people short since July.\r\nWho will be in the room\r\nThe Process Quality Engineer — and, in a group of three, Somchai · Lead Operator,\r\nNight Shift, Line 2.\r\nYour day\r\nThree operators short of fourteen since July. Target 1,150 strips a shift; you run 4%\r\nbehind. Start-up is your most hectic half hour.\r\nHow you feel walking into this meeting\r\nLast week's quality review showed a slide — “Night shift: 2 drift events” — in red, in\r\nfront of your manager. Nobody from Quality spoke to you first.\r\nWhat matters to you\r\nBeing asked first. Practical help — the gauge. Not being shown in red without warning.\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      2\r\n\n                           Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n ONLY YOU KNOW THIS\r\n The width gauge on Line 2 is slow to zero after warm-up: six to seven minutes, not four.\r\n Operators skip the check because it holds up output. You asked Maintenance to fix it in\r\n August.\r\n ▪ In August you asked Maintenance to fix the gauge. The request is still open —\r\n    nobody has come.\r\n When you tell it Only if Quality asks a real question about what start-up looks like.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “We don't have time at start-up.”\r\n ▪ “Day shift has a full crew — of course they can do it.”\r\n ▪ “Why did I hear about this on a slide?”\r\n ▪ “Another check. Who does the extra work?”\r\n Yes — or no\r\n When you say yes Quality asks what start-up looks like BEFORE proposing,\r\n acknowledges the slide and offers help with the gauge → Arun agrees to trial the check\r\n on Line 2 for two weeks.\r\n When you stay at no Quality opens with the scrap number and “must” → Arun stays\r\n polite, says he'll “look at it”, commits to nothing.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                         Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                               Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท B · คนที่ตัดสินใจ\r\n  รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์\r\n  คุณเล่นเป็น: อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก\r\nยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี\r\nใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง\r\nตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง\r\nกะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว\r\nบันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์\r\n2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น\r\nที่สุดของกะ\r\nใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2\r\nครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ\r\nกระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      4\r\n\n                               Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                  เกิดอะไรขึ้น\r\n\r\n กรกฎาคม                  พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14\r\n                          คนเหลือ 11 คน\r\n\r\n 3 สัปดาห์ก่อน            ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน\r\n                          ค่า ตรวจพบตอนอบ\r\n\r\n สัปดาห์ที่แล้ว           หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น\r\n                          และทิ้ง 96 เส้น\r\n\r\n วันศุกร์ที่แล้ว          ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2\r\n                          ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย\r\n                          กับอรุณก่อน\r\n\r\n วันนี้ 21:30 น.          วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                       ตัวเลข\r\n\r\n ความกว้างหลุด ใน 3 เดือนที่ผ่าน              กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)\r\n มา\r\n\r\n ยางที่ได้รับผลกระทบ                          กักไว้ 410 เส้น · ทิ้ง 96 เส้น\r\n\r\n ค่าเสียหายจนถึงตอนนี้ (ของเสีย +             ประมาณ 290,000 บาท\r\n ตรวจซ้ำ)\r\n\r\n ความกว้างหลุดตอนไหน                          ใน 40 นาทีแรกหลังเริ่มเดินไลน์\r\n\r\n คนกะดึกไลน์ 2                                11 จาก 14 คน ตั้งแต่กรกฎาคม\r\n\r\n เป้ากะดึก                                    1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%\r\n\r\n การวัดที่ Quality ต้องการ                    4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน\r\n เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา\r\n มาก่อนเวลาเพื่อเช็กไลน์\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                             Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคืออรุณ หัวหน้ากะดึก ไลน์ Extrusion 2 ทำงานในโรงงานมา 15 ปี เป็นหัวหน้ากะมา 4\r\nปี ลูกทีมเคารพคุณเพราะคุณปกป้องพวกเขา คุณถูกวัดผลที่ยอดผลิต และขาดคน 3 คน\r\nมาตั้งแต่กรกฎาคม\r\nใครจะอยู่ในห้อง\r\nวิศวกรคุณภาพกระบวนการ จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้า\r\nพนักงาน กะดึก ไลน์ 2 อยู่ด้วย\r\nวันของคุณ\r\nขาดคน 3 จาก 14 คนมาตั้งแต่กรกฎาคม เป้า 1,150 เส้นต่อกะ ตอนนี้ช้ากว่าเป้า 4% ช่วง\r\nเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่นที่สุดของคุณ\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nสัปดาห์ที่แล้ว ที่ประชุมคุณภาพขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง\r\nต่อหน้าหัวหน้าของคุณ โดยไม่มีใครจาก Quality มาคุยกับคุณก่อนเลย\r\nสิ่งที่สำคัญสำหรับคุณ\r\nอยากให้ถามกันก่อน อยากได้ความช่วยเหลือที่ใช้ได้จริง (เรื่องเกจ) และไม่อยากถูกขึ้นตัว\r\nแดงโดยไม่บอกกันก่อน\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n เกจวัดความกว้างที่ไลน์ 2 ตั้งศูนย์ช้าหลังวอร์มเครื่อง ใช้ 6–7 นาที ไม่ใช่ 4 นาที พนักงาน\r\n เลยข้ามการวัด เพราะทำให้ยอดผลิตช้า คุณแจ้งฝ่ายซ่อมบำรุงไปแล้วตั้งแต่สิงหาคม\r\n  ▪ เดือนสิงหาคม คุณแจ้งฝ่ายซ่อมบำรุงให้มาแก้เกจแล้ว เรื่องยังค้างอยู่ ไม่มีใครมา\r\n     เลย\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามจริง ๆ ว่าช่วงเริ่มเดินไลน์เป็นอย่างไร\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “ตอนเริ่มเดินไลน์ไม่มีเวลาหรอก”\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      6\r\n\n                             Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n ▪ “กะเช้าคนครบ ก็ทำได้สิ”\r\n ▪ “ทำไมผมต้องมารู้เรื่องนี้จากสไลด์”\r\n ▪ “เช็กเพิ่มอีกแล้ว แล้วใครจะทำงานส่วนที่เพิ่มขึ้น”\r\n ตอบตกลง หรือยืนคำว่าไม่\r\n\r\n เมื่อไรจะตอบตกลง ถ้า Quality ถามว่าช่วงเริ่มเดินไลน์เป็นอย่างไร ก่อนจะเสนออะไร\r\n ยอมรับเรื่องสไลด์ และเสนอช่วยเรื่องเกจ → อรุณยอมลองวัดที่ไลน์ 2 เป็นเวลา 2 สัปดาห์\r\n เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เปิดด้วยตัวเลขของเสียและคำว่า “ต้อง” → อรุณตอบ\r\n สุภาพ บอกว่า “จะลองดู” แต่ไม่รับปากอะไรเลย\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน\r\n   นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      7\r\n\n"
  },
  "C": {
    "en": "                              Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ROLE C · A COLLEAGUE IN THE MEETING\r\n  Round 1 · plant version · The first-piece check\r\n  You play: Somchai · Lead Operator, Night Shift, Line 2\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\nYou play this role only in a group of three.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nExtrusion Line 2 makes the tread strips that go onto green tyres before curing. Each\r\nstrip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow\r\nis not seen at extrusion — it is only caught hours later, when the tyre comes out of the\r\ncuring press. By then the tyre is finished and has to be quarantined, re-inspected or\r\nscrapped.\r\nDay shift runs a first-piece width check at every start-up: three measurements on the\r\nfirst strips, logged on the line tablet. Night shift does not run it consistently. Since July\r\nthe night crew on Line 2 has been three operators short — eleven people doing the\r\nwork of fourteen — and start-up is the busiest half hour of the shift.\r\nTwice in the last three weeks, strips made in the first 40 minutes of the night shift\r\ndrifted out of tolerance. Quality traced both events to night-shift start-ups. The Process\r\nQuality Engineer now wants the night shift to run the check — and has no authority\r\nover the night crew.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n July                        Three night-shift operators leave Line 2 and are not replaced. The\r\n                             crew drops from 14 to 11.\r\n Three weeks ago             First drift: strips from the first 40 minutes of the night shift run out of\r\n                             width. Caught at curing.\r\n Last week                   Second drift, same pattern, same time of night. In total 410 green\r\n                             tyres quarantined, 96 scrapped.\r\n Last Friday                 The weekly quality review shows a slide — “Night shift: 2 drift events”\r\n                             — in red, in front of Arun's manager. Nobody from Quality spoke to\r\n                             Arun first.\r\n Today, 21:30                The Process Quality Engineer meets Arun in the Line 2 office, before\r\n                             the night shift starts.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                        THE NUMBER\r\n\r\n Drift events, last three months             Day shift 0 · Night shift 2 (both in the last three weeks)\r\n Tyres affected                              410 quarantined · 96 scrapped\r\n Cost so far (scrap + re-inspection)         about THB 290,000\r\n When the drift happens                      in the first 40 minutes after start-up\r\n Night crew on Line 2                        11 of 14 since July\r\n Night-shift target                          1,150 strips a shift — running 4% behind\r\n The check Quality wants                     4 minutes · 3 measurements · logged on the tablet\r\n\r\n\r\n The meeting\r\n Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his\r\n start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too\r\n — he came in early to check the line.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nSomchai · Lead Operator, Night Shift, Line 2. You run start-up yourself: warm-up, the\r\nfirst strips, getting the line to speed. Eleven people do the work of fourteen. You have\r\nworked nights on Line 2 for nine years.\r\nWho will be in the room\r\nArun · Night-shift Supervisor, Extrusion Line 2 (the person who decides) and the\r\nProcess Quality Engineer.\r\nYour part in the meeting\r\nArun leads. You speak when Quality asks you, or when the talk turns to how the line\r\nreally runs. If Quality only talks to Arun, stay quiet. If Arun is put on the spot unfairly,\r\nback him up.\r\nHow you feel walking into this meeting\r\nQuiet and careful in front of Quality. You think the check is fair — but nobody has\r\nasked the people who would do it.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                         Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nWhat matters to you\r\nBeing treated as the expert on the line. Not being blamed. A check that doesn't slow\r\nthe start.\r\n\r\n ONLY YOU KNOW THIS\r\n There is an easy fix. If someone starts zeroing the gauge during warm-up, ten minutes\r\n before the first strip, it is ready on time and the check costs no output. You have never\r\n said it, because no one asked you.\r\n When you tell it Only if Quality asks you directly how start-up works, or what would\r\n make the check easy.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “The gauge takes too long — you try it at ten at night.”\r\n ▪ “We check by eye when it looks wrong.”\r\n ▪ “Ask the day shift how long their gauge takes.”\r\n When you help\r\n If Quality asks your view and takes up the warm-up idea, say you will run it on Monday\r\n — that makes it easy for Arun to say yes.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                         Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                             Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท C · เพื่อนร่วมงานในห้องประชุม\r\n  รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์\r\n  คุณเล่นเป็น: สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\nบทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก\r\nยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี\r\nใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง\r\nตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง\r\nกะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว\r\nบันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์\r\n2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น\r\nที่สุดของกะ\r\nใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2\r\nครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ\r\nกระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                             Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                  เกิดอะไรขึ้น\r\n\r\n กรกฎาคม                  พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14\r\n                          คนเหลือ 11 คน\r\n\r\n 3 สัปดาห์ก่อน            ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน\r\n                          ค่า ตรวจพบตอนอบ\r\n\r\n สัปดาห์ที่แล้ว           หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น\r\n                          และทิ้ง 96 เส้น\r\n\r\n วันศุกร์ที่แล้ว          ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2\r\n                          ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย\r\n                          กับอรุณก่อน\r\n\r\n วันนี้ 21:30 น.          วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                        ตัวเลข\r\n\r\n ความกว้างหลุด ใน 3 เดือนที่ผ่าน               กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)\r\n มา\r\n\r\n ยางที่ได้รับผลกระทบ                           กักไว้ 410 เส้น · ทิ้ง 96 เส้น\r\n\r\n ค่าเสียหายจนถึงตอนนี้ (ของเสีย +              ประมาณ 290,000 บาท\r\n ตรวจซ้ำ)\r\n\r\n ความกว้างหลุดตอนไหน                           ใน 40 นาทีแรกหลังเริ่มเดินไลน์\r\n\r\n คนกะดึกไลน์ 2                                 11 จาก 14 คน ตั้งแต่กรกฎาคม\r\n\r\n เป้ากะดึก                                     1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%\r\n\r\n การวัดที่ Quality ต้องการ                     4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน\r\n เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา\r\n มาก่อนเวลาเพื่อเช็กไลน์\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                           Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nสมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2 คุณเป็นคนเริ่มเดินไลน์เอง: วอร์มเครื่อง ดอกยาง\r\nชุดแรก และเร่งไลน์ให้ได้ความเร็ว คน 11 คนทำงานของ 14 คน คุณทำกะดึกที่ไลน์ 2 มา\r\n9 ปีแล้ว\r\n\r\nใครจะอยู่ในห้อง\r\nอรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 (คนที่ตัดสินใจ) และวิศวกรคุณภาพกระบวนการ\r\nจากฝ่าย Quality\r\nบทบาทของคุณในห้องประชุม\r\nอรุณเป็นคนนำ คุณพูดเมื่อ Quality ถามคุณ หรือเมื่อคุยกันเรื่องการทำงานจริงที่ไลน์ ถ้า\r\nQuality คุยแต่กับอรุณ ให้เงียบไว้ ถ้าอรุณถูกต้อนอย่างไม่ยุติธรรม ให้ช่วยเขา\r\n\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nเงียบและระวังตัวเมื่ออยู่ต่อหน้า Quality คุณคิดว่าการวัดก็สมเหตุสมผล แต่ไม่มีใครถาม\r\nคนที่ต้องลงมือทำเลย\r\nสิ่งที่สำคัญสำหรับคุณ\r\nได้รับการยอมรับว่าเป็นผู้รู้เรื่องไลน์ ไม่ถูกโทษ และการวัดที่ไม่ทำให้การเริ่มเดินไลน์ช้า\r\nลง\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n มีวิธีแก้ง่าย ๆ ถ้ามีคนเริ่มตั้งศูนย์เกจระหว่างวอร์มเครื่อง ก่อนดอกยางเส้นแรก 10 นาที\r\n เกจจะพร้อมทันเวลา และการวัดก็ไม่ทำให้ยอดผลิตหายเลย คุณไม่เคยพูด เพราะไม่มี\r\n ใครถาม\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามคุณโดยตรงว่าการเริ่มเดินไลน์ทำอย่างไร หรือ\r\n อะไรจะทำให้การวัดง่ายขึ้น\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “เกจมันช้า ลองมาทำตอนสี่ทุ่มดูสิ”\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                          Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n ▪ “ถ้าดูแล้วแปลก ๆ เราก็ดูด้วยตาอยู่แล้ว”\r\n ▪ “ลองถามกะเช้าสิ ว่าเกจเขาใช้เวลากี่นาที”\r\n เมื่อไรจะช่วย\r\n\r\n ถ้า Quality ถามความเห็นคุณ และรับไอเดียเรื่องตั้งศูนย์ตอนวอร์มเครื่อง ให้บอกว่าคุณ\r\n จะเริ่มทำวันจันทร์ ซึ่งจะทำให้อรุณตอบตกลงได้ง่ายขึ้น\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน\r\n   นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |       7\r\n\n"
  },
  "2A": {
    "en": "                                          Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ROLE A · QUALITY\r\n  Round 1 · head-office version · The shipment on hold\r\n  You play: Customer Quality Engineer\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the\r\norder: 1,200 truck tyres of one size, delivered to the customer's depot on Friday\r\nmorning. The customer is Nisa's biggest account — 18% of her yearly target — and last\r\nquarter a late delivery cost a penalty and a hard call with their purchasing director.\r\nLast Thursday the plant's final audit sampled 60 tyres from one production week of\r\nthat size and found marks in the bead area on 7 of them. Quality put the whole week\r\n— 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is\r\nafter the delivery.\r\nOn Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying\r\nher director. The Customer Quality Engineer at head office has been asked to sort it out\r\nwith her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Two weeks ago               Nisa confirms 1,200 tyres to the customer, delivery Friday morning.\r\n Last Thursday               Final audit at the plant: bead-area marks on 7 of 60 sampled tyres\r\n                             from one production week. Quality holds all 1,200 tyres of that week.\r\n Last Friday                 Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200\r\n                             tyres.\r\n Monday                      Nisa emails the plant: “release at Sales' risk”, copying her director.\r\n Today (Tuesday),            The Customer Quality Engineer meets Nisa at head office.\r\n 10:00\r\n Wednesday 12:00             Last moment for Supply Chain to change Friday's truck.\r\n Friday 07:00 · 18:00        The truck leaves · the re-inspection result is due.\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                          THE NUMBER\r\n\r\n Tyres on hold                                 1,200 (one production week, one size)\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                                       Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n WHAT                                      THE NUMBER\r\n\r\n Finding at final audit                    bead-area marks on 7 of 60 sampled\r\n Re-inspection result                      Friday 18:00 — after the planned delivery\r\n Same size, other weeks, in the            450 tyres, not affected\r\n warehouse\r\n This customer's share of Nisa's           18%\r\n target\r\n Truck booked                              one truck, Friday 07:00, for 1,200 tyres\r\n\r\n\r\n The meeting\r\n A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight\r\n from a call with the customer. In a group of three, Wanida (Delivery Planner) joins,\r\n because the truck has to be decided by Wednesday noon.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are the Customer Quality Engineer at head office. You own the link between plant\r\nquality and customers. You did not make the hold — the plant did — but you have to\r\nhold the line with Sales and help the customer.\r\nWho will be in the room\r\nNisa · Key Account Manager, Fleet Sales — and, in a group of three, Wanida · Delivery\r\nPlanner, Supply Chain.\r\n\r\n What you want them to agree to\r\n Keep the held batch on hold until the re-inspection result, and agree with Nisa — by\r\n Wednesday noon — what the customer is told and what can still ship on Friday.\r\n\r\n\r\n\r\nWhat you know\r\n ▪ 1,200 tyres on hold; re-inspection results Friday 18:00.\r\n ▪ 7 of 60 sampled tyres with bead-area marks.\r\n ▪ 450 tyres of the same size from other weeks are in the warehouse, not affected.\r\nWhat you can do for them\r\n ▪ Ask the plant to re-inspect on the weekend shift and finish by Friday noon.\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      2\r\n\n                                        Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n ▪ Release the 450 unaffected tyres for Friday.\r\n ▪ Join the call with the customer if she wants.\r\nWhat you will not give up\r\nNo release of the held batch before the results.\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet A in your workbook (pages 25–26). Write the\r\n    actual words you will say.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. The other side will say no at least twice, with real reasons. That is the exercise, not a\r\n    failure — keep listening and asking.\r\n4. Afterwards: the other side gives you feedback on Sheet B. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                                         Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท A · QUALITY\r\n  รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้\r\n  คุณเล่นเป็น: วิศวกรคุณภาพฝั่ งลูกค้า (Customer Quality)\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย\r\nลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า\r\nเช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ\r\nไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด\r\nซื้อของลูกค้า\r\nวันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์\r\nหนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200\r\nเส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ\r\nวันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง”\r\nและสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย\r\nให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ\r\nเที่ยววันศุกร์จะหลุด\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 2 สัปดาห์ก่อน              นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์\r\n\r\n วันพฤหัสที่แล้ว            ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ\r\n                            ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น\r\n\r\n วันศุกร์ที่แล้ว            วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง\r\n                            1,200 เส้น\r\n\r\n วันจันทร์                  นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง”\r\n                            สำเนาถึงผู้อำนวยการของเธอ\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      4\r\n\n                                       Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n เมื่อไร                  เกิดอะไรขึ้น\r\n\r\n วันนี้ (อังคาร) 10:00    วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่\r\n น.\r\n\r\n พุธ 12:00 น.             เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้\r\n\r\n ศุกร์ 07:00 · 18:00 น.   รถออก · ผลตรวจซ้ำออก\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                    ตัวเลข\r\n\r\n ยางที่ถูกกัก                              1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)\r\n\r\n สิ่งที่พบตอนตรวจสุดท้าย                   รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม\r\n\r\n ผลตรวจซ้ำ                                 วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ\r\n\r\n ยางขนาดเดียวกัน จากสัปดาห์อื่น            450 เส้น ไม่ได้รับผลกระทบ\r\n ในคลัง\r\n\r\n สัดส่วนของลูกค้ารายนี้ในเป้าของ           18%\r\n นิสา\r\n\r\n รถที่จองไว้                               1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า\r\n แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย\r\n เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือวิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ ดูแลเรื่องคุณภาพระหว่างโรงงานกับลูกค้า\r\nคุณไม่ได้เป็นคนสั่งกักของ (โรงงานเป็นคนสั่ง) แต่คุณต้องยืนหยัดกับฝ่ายขาย และช่วย\r\nดูแลลูกค้าไปพร้อมกัน\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                                          Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality\r\n\r\n\r\n\r\nใครจะอยู่ในห้อง\r\nนิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต และถ้าเล่นกัน 3 คน จะมี วนิดา · เจ้า\r\nหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน อยู่ด้วย\r\n\r\n สิ่งที่คุณอยากให้เขาตกลง\r\n\r\n ให้ยังกักล็อตนั้นไว้จนกว่าผลตรวจซ้ำจะออก และตกลงกับนิสาภายในเที่ยงวันพุธ ว่า\r\n จะแจ้งลูกค้าอย่างไร และวันศุกร์ยังส่งอะไรได้บ้าง\r\n\r\n\r\n\r\nสิ่งที่คุณรู้\r\n ▪ ยาง เส้นถูกกักไว้ ผลตรวจซ้ำออกวันศุกร์ น\r\n                1,200                                                     18:00 .\r\n ▪ สุ่ม เส้น พบรอยที่ขอบยาง เส้น\r\n                60                            7\r\n ▪ มียางขนาดเดียวกันจากสัปดาห์อื่น เส้นในคลัง ไม่ได้รับผลกระทบ\r\n                                                      450\r\n\r\nสิ่งที่คุณทำให้เขาได้\r\n ▪ ขอให้โรงงานตรวจซ้ำในกะวันหยุด ให้เสร็จภายในเที่ยงวันศุกร์\r\n ▪ ปล่อยยาง เส้นที่ไม่ได้รับผลกระทบให้ส่งวันศุกร์ได้\r\n                        450\r\n ▪ เข้าร่วมคุยกับลูกค้าด้วย ถ้าเธอต้องการ\r\nสิ่งที่คุณจะไม่ยอมถอย\r\nไม่ปล่อยล็อตที่ถูกกักก่อนผลตรวจจะออก\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 25–26) เขียนคำที่คุณจะ\r\n     พูดจริง ๆ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้\r\n     ฟังและถามต่อไป\r\n4. หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู\r\n     ตัวอย่างคำตอบ\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      6\r\n\n"
  },
  "2B": {
    "en": "                            Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ROLE B · THE PERSON WHO DECIDES\r\n  Round 1 · head-office version · The shipment on hold\r\n  You play: Nisa · Key Account Manager, Fleet Sales\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the\r\norder: 1,200 truck tyres of one size, delivered to the customer's depot on Friday\r\nmorning. The customer is Nisa's biggest account — 18% of her yearly target — and last\r\nquarter a late delivery cost a penalty and a hard call with their purchasing director.\r\nLast Thursday the plant's final audit sampled 60 tyres from one production week of\r\nthat size and found marks in the bead area on 7 of them. Quality put the whole week\r\n— 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is\r\nafter the delivery.\r\nOn Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying\r\nher director. The Customer Quality Engineer at head office has been asked to sort it out\r\nwith her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Two weeks ago               Nisa confirms 1,200 tyres to the customer, delivery Friday morning.\r\n Last Thursday               Final audit at the plant: bead-area marks on 7 of 60 sampled tyres\r\n                             from one production week. Quality holds all 1,200 tyres of that week.\r\n Last Friday                 Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200\r\n                             tyres.\r\n Monday                      Nisa emails the plant: “release at Sales' risk”, copying her director.\r\n Today (Tuesday),            The Customer Quality Engineer meets Nisa at head office.\r\n 10:00\r\n Wednesday 12:00             Last moment for Supply Chain to change Friday's truck.\r\n Friday 07:00 · 18:00        The truck leaves · the re-inspection result is due.\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                            THE NUMBER\r\n\r\n Tyres on hold                                   1,200 (one production week, one size)\r\n\r\n\r\n                               Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n WHAT                                           THE NUMBER\r\n\r\n Finding at final audit                         bead-area marks on 7 of 60 sampled\r\n Re-inspection result                           Friday 18:00 — after the planned delivery\r\n Same size, other weeks, in the                 450 tyres, not affected\r\n warehouse\r\n This customer's share of Nisa's                18%\r\n target\r\n Truck booked                                   one truck, Friday 07:00, for 1,200 tyres\r\n\r\n\r\n The meeting\r\n A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight\r\n from a call with the customer. In a group of three, Wanida (Delivery Planner) joins,\r\n because the truck has to be decided by Wednesday noon.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are Nisa, Key Account Manager in Fleet Sales. Eight years in sales, the last three on\r\nfleet accounts. You are measured on on-time-in-full and revenue. You have given your\r\nword to this customer and you do not want to look careless.\r\nWho will be in the room\r\nThe Customer Quality Engineer — and, in a group of three, Wanida · Delivery Planner,\r\nSupply Chain.\r\nYour day\r\nYour KPIs are on-time-in-full and revenue for the fleet accounts. This customer is 18%\r\nof your target. Last quarter a late delivery cost a penalty and a hard call with their\r\npurchasing director.\r\nHow you feel walking into this meeting\r\nQuality is blocking a sale “for 7 marks out of 60”. You have already promised Friday.\r\nYou feel Quality never faces the customer.\r\nWhat matters to you\r\nKeeping her word to the customer. Not losing the account. Not being made to look\r\ncareless.\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                        Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n ONLY YOU KNOW THIS\r\n The customer needs only 400 tyres this week, for 50 new trucks going into service; the\r\n other 800 are stock for the next two months. You haven't told anyone, because you\r\n promised the full order and don't want to look as if you over-promised.\r\n ▪ The customer is bringing 50 new trucks into service this week — 50 trucks × 8 tyres =\r\n   400 tyres. The other 800 are stock for the next two months.\r\n When you tell it Only if Quality asks what the customer actually needs this week.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “7 out of 60 — the rest are fine. Release it.”\r\n ▪ “Sales will sign for the risk.”\r\n ▪ “You don't have to face the customer. I do.”\r\n ▪ “Every time we have a big order, Quality finds something.”\r\n Yes — or no\r\n When you say yes Quality asks about the customer's real need before arguing about\r\n the defect, and offers a way to keep her promise → Nisa reveals the 400, agrees to ship\r\n the unaffected stock on Friday, keep the hold, and call the customer together.\r\n When you stay at no Quality opens with the defect rate and “we cannot release” →\r\n “Then I'll take it to the plant director.”\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                          Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท B · คนที่ตัดสินใจ\r\n  รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้\r\n  คุณเล่นเป็น: นิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย\r\nลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า\r\nเช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ\r\nไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด\r\nซื้อของลูกค้า\r\nวันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์\r\nหนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200\r\nเส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ\r\nวันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง”\r\nและสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย\r\nให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ\r\nเที่ยววันศุกร์จะหลุด\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 2 สัปดาห์ก่อน              นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์\r\n\r\n วันพฤหัสที่แล้ว            ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ\r\n                            ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น\r\n\r\n วันศุกร์ที่แล้ว            วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง\r\n                            1,200 เส้น\r\n\r\n วันจันทร์                  นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง”\r\n                            สำเนาถึงผู้อำนวยการของเธอ\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                          Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n เมื่อไร                   เกิดอะไรขึ้น\r\n\r\n วันนี้ (อังคาร) 10:00     วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่\r\n น.\r\n\r\n พุธ 12:00 น.              เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้\r\n\r\n ศุกร์ 07:00 · 18:00 น.    รถออก · ผลตรวจซ้ำออก\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                        ตัวเลข\r\n\r\n ยางที่ถูกกัก                                  1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)\r\n\r\n สิ่งที่พบตอนตรวจสุดท้าย                       รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม\r\n\r\n ผลตรวจซ้ำ                                     วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ\r\n\r\n ยางขนาดเดียวกัน จากสัปดาห์อื่น                450 เส้น ไม่ได้รับผลกระทบ\r\n ในคลัง\r\n\r\n สัดส่วนของลูกค้ารายนี้ในเป้าของ               18%\r\n นิสา\r\n\r\n รถที่จองไว้                                   1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า\r\n แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย\r\n เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือนิสา ผู้จัดการดูแลลูกค้ารายใหญ่ ฝ่ายขายลูกค้ากองรถ ทำงานขายมา 8 ปี ดูแล\r\nลูกค้ากองรถมา 3 ปี คุณถูกวัดผลที่การส่งของครบและตรงเวลา และยอดขาย คุณให้\r\nคำมั่นกับลูกค้ารายนี้ไว้แล้ว และไม่อยากดูเป็นคนสะเพร่า\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                           Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nใครจะอยู่ในห้อง\r\nวิศวกรคุณภาพฝั่ งลูกค้า (Customer Quality) จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี\r\nวนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน อยู่ด้วย\r\nวันของคุณ\r\nKPI ของคุณคือการส่งของครบและตรงเวลา และยอดขายลูกค้าฟลีต ลูกค้ารายนี้คิดเป็น\r\n18% ของเป้าคุณ ไตรมาสที่แล้วส่งของช้าจนโดนค่าปรับ และต้องคุยหนักกับผู้อำนวย\r\nการจัดซื้อของเขา\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nQuality กำลังขวางการขาย “เพราะรอยแค่ 7 จาก 60 เส้น” คุณสัญญาวันศุกร์ไปแล้ว\r\nและรู้สึกว่า Quality ไม่เคยต้องไปเผชิญหน้ากับลูกค้า\r\nสิ่งที่สำคัญสำหรับคุณ\r\nรักษาคำพูดกับลูกค้า ไม่เสียลูกค้ารายนี้ และไม่ถูกมองว่าทำงานสะเพร่า\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n จริง ๆ แล้วสัปดาห์นี้ลูกค้าต้องการแค่ 400 เส้น สำหรับรถใหม่ 50 คันที่จะเริ่มวิ่ง อีก 800\r\n เส้นเป็นสต็อกสำหรับ 2 เดือนข้างหน้า คุณยังไม่ได้บอกใคร เพราะสัญญาไว้เต็มจำนวน\r\n และไม่อยากดูเหมือนรับปากเกินตัว\r\n  ▪ สัปดาห์นี้ลูกค้าจะเริ่มใช้รถบรรทุกใหม่ คัน — คัน เส้น    50             50         ×8           = 400 เส้น อีก 800\r\n     เส้นคือสต็อกสำหรับ 2 เดือนข้างหน้า\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามว่าสัปดาห์นี้ลูกค้าต้องการอะไรจริง ๆ\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “7 จาก 60 เอง ที่เหลือก็ดี ปล่อยไปเถอะ”\r\n ▪ “ฝ่ายขายเซ็นรับความเสี่ยงเอง”\r\n ▪ “คุณไม่ต้องไปเจอลูกค้า ฉันต้องเจอ”\r\n ▪ “ทุกครั้งที่มีออเดอร์ใหญ่ ต้องเจออะไรสักอย่าง”\r\n                                        Quality\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                      Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n ตอบตกลง หรือยืนคำว่าไม่\r\n\r\n เมื่อไรจะตอบตกลง ถ้า Quality ถามถึงความต้องการจริงของลูกค้าก่อนจะเถียงเรื่อง\r\n ตำหนิ และเสนอทางที่ช่วยให้เธอรักษาคำพูดได้ → นิสาบอกเรื่อง 400 เส้น ตกลงส่งยางที่\r\n ไม่ได้รับผลกระทบวันศุกร์ ยังกักล็อตไว้ และโทรหาลูกค้าด้วยกัน\r\n เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เปิดด้วยอัตราตำหนิและคำว่า “ปล่อยไม่ได้” → “งั้นฉัน\r\n จะไปคุยกับผู้อำนวยการโรงงานเอง”\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน\r\n   นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |     7\r\n\n"
  },
  "2C": {
    "en": "                          Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ROLE C · A COLLEAGUE IN THE MEETING\r\n  Round 1 · head-office version · The shipment on hold\r\n  You play: Wanida · Delivery Planner, Supply Chain\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\nYou play this role only in a group of three.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the\r\norder: 1,200 truck tyres of one size, delivered to the customer's depot on Friday\r\nmorning. The customer is Nisa's biggest account — 18% of her yearly target — and last\r\nquarter a late delivery cost a penalty and a hard call with their purchasing director.\r\nLast Thursday the plant's final audit sampled 60 tyres from one production week of\r\nthat size and found marks in the bead area on 7 of them. Quality put the whole week\r\n— 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is\r\nafter the delivery.\r\nOn Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying\r\nher director. The Customer Quality Engineer at head office has been asked to sort it out\r\nwith her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.\r\nWhat happened, and when\r\n WHEN                         WHAT HAPPENED\r\n\r\n Two weeks ago                Nisa confirms 1,200 tyres to the customer, delivery Friday morning.\r\n Last Thursday                Final audit at the plant: bead-area marks on 7 of 60 sampled tyres\r\n                              from one production week. Quality holds all 1,200 tyres of that week.\r\n Last Friday                  Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200\r\n                              tyres.\r\n Monday                       Nisa emails the plant: “release at Sales' risk”, copying her director.\r\n Today (Tuesday),             The Customer Quality Engineer meets Nisa at head office.\r\n 10:00\r\n Wednesday 12:00              Last moment for Supply Chain to change Friday's truck.\r\n Friday 07:00 · 18:00         The truck leaves · the re-inspection result is due.\r\n\r\n\r\n\r\n\r\n                                Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                              THE NUMBER\r\n\r\n Tyres on hold                                     1,200 (one production week, one size)\r\n Finding at final audit                            bead-area marks on 7 of 60 sampled\r\n Re-inspection result                              Friday 18:00 — after the planned delivery\r\n Same size, other weeks, in the                    450 tyres, not affected\r\n warehouse\r\n This customer's share of Nisa's                   18%\r\n target\r\n Truck booked                                      one truck, Friday 07:00, for 1,200 tyres\r\n\r\n\r\n The meeting\r\n A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight\r\n from a call with the customer. In a group of three, Wanida (Delivery Planner) joins,\r\n because the truck has to be decided by Wednesday noon.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nWanida · Delivery Planner, Supply Chain. You book the trucks. One truck slot is booked\r\nfor Friday 07:00 for 1,200 tyres. Every late change lands on your desk, and you are the\r\none blamed when trucks wait.\r\nWho will be in the room\r\nNisa · Key Account Manager, Fleet Sales (the person who decides) and the Customer\r\nQuality Engineer.\r\nYour part in the meeting\r\nNisa leads. You come in when trucks, dates or numbers come up. You lean towards\r\nwhoever gives you a clear decision you can plan.\r\nHow you feel walking into this meeting\r\nStressed and practical. You don't care who wins the argument — you need a decision\r\nyou can plan.\r\nWhat matters to you\r\nA clear decision, early enough to plan. Not re-booking trucks at the last minute.\r\n\r\n\r\n                                 Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                       Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n ONLY YOU KNOW THIS\r\n You can split the delivery into two drops for the same cost — one truck on Friday, one\r\n next week — but only if you know by Wednesday noon. Nobody has asked you what is\r\n possible.\r\n When you tell it When someone asks what is possible on the delivery side, or gives you\r\n a clear deadline.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “I need to know by Wednesday noon, or Friday's truck is lost.”\r\n ▪ “Every time Sales and Quality argue, my trucks wait.”\r\n ▪ “Just tell me: how many tyres, and when?”\r\n When you help\r\n If Quality gives you a clear decision and a date, offer the two drops — that makes Nisa's\r\n split delivery easy.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                        Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท C · เพื่อนร่วมงานในห้องประชุม\r\n  รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้\r\n  คุณเล่นเป็น: วนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\nบทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย\r\nลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า\r\nเช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ\r\nไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด\r\nซื้อของลูกค้า\r\nวันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์\r\nหนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200\r\nเส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ\r\nวันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง”\r\nและสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย\r\nให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ\r\nเที่ยววันศุกร์จะหลุด\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 2 สัปดาห์ก่อน              นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์\r\n\r\n วันพฤหัสที่แล้ว            ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ\r\n                            ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น\r\n\r\n วันศุกร์ที่แล้ว            วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง\r\n                            1,200 เส้น\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                          Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n เมื่อไร                      เกิดอะไรขึ้น\r\n\r\n วันจันทร์                    นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง”\r\n                              สำเนาถึงผู้อำนวยการของเธอ\r\n\r\n วันนี้ (อังคาร) 10:00        วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่\r\n น.\r\n\r\n พุธ 12:00 น.                 เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้\r\n\r\n ศุกร์ 07:00 · 18:00 น.       รถออก · ผลตรวจซ้ำออก\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                           ตัวเลข\r\n\r\n ยางที่ถูกกัก                                     1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)\r\n\r\n สิ่งที่พบตอนตรวจสุดท้าย                          รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม\r\n\r\n ผลตรวจซ้ำ                                        วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ\r\n\r\n ยางขนาดเดียวกัน จากสัปดาห์อื่น                   450 เส้น ไม่ได้รับผลกระทบ\r\n ในคลัง\r\n\r\n สัดส่วนของลูกค้ารายนี้ในเป้าของ                  18%\r\n นิสา\r\n\r\n รถที่จองไว้                                      1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า\r\n แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย\r\n เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ\r\n\r\n\r\n\r\n\r\n                                Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                           Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nวนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน คุณเป็นคนจองรถ ตอนนี้จองรถ\r\nไว้ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง 1,200 เส้น ทุกการเปลี่ยนแปลงนาทีสุดท้ายมาตก\r\nที่คุณ และคุณคือคนที่โดนตำหนิเมื่อรถต้องรอ\r\nใครจะอยู่ในห้อง\r\nนิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต (คนที่ตัดสินใจ) และวิศวกรคุณภาพฝั่ ง\r\nลูกค้า (Customer Quality) จากฝ่าย Quality\r\nบทบาทของคุณในห้องประชุม\r\nนิสาเป็นคนนำ คุณพูดเมื่อคุยถึงรถ วันที่ หรือจำนวน คุณจะเอนไปทางคนที่ให้คำตอบชัด\r\nๆ ที่เอาไปวางแผนต่อได้\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nเครียดแต่ทำงานแบบตรงไปตรงมา คุณไม่สนว่าใครจะชนะ ขอแค่ได้คำตอบที่เอาไป\r\nวางแผนได้\r\nสิ่งที่สำคัญสำหรับคุณ\r\nได้คำตอบที่ชัดเจนและเร็วพอจะวางแผน ไม่ต้องจองรถใหม่ในนาทีสุดท้าย\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n คุณแบ่งส่งเป็น 2 เที่ยวได้ในราคาเท่าเดิม เที่ยวแรกวันศุกร์ เที่ยวที่สองสัปดาห์หน้า แต่\r\n ต้องรู้ภายในเที่ยงวันพุธ ยังไม่มีใครถามคุณเลยว่าทำอะไรได้บ้าง\r\n จะบอกเมื่อไร บอกเมื่อมีคนถามว่าฝั่ งขนส่งทำอะไรได้บ้าง หรือให้กำหนดเวลาที่ชัดเจน\r\n กับคุณ\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “ฉันต้องรู้ภายในเที่ยงวันพุธ ไม่งั้นรถวันศุกร์หลุด”\r\n ▪ “ทุกครั้งที่ฝ่ายขายกับ เถียงกัน รถของฉันต้องรอ”\r\n                                       Quality\r\n ▪ “บอกมาแค่ว่า กี่เส้น แล้วเมื่อไร”\r\n                                 Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                    Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n เมื่อไรจะช่วย\r\n\r\n ถ้า Quality ให้คำตอบที่ชัดและวันที่ ให้เสนอการแบ่งส่ง 2 เที่ยว ซึ่งจะทำให้นิสาแบ่งส่งได้\r\n ง่าย\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน\r\n   นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |       7\r\n\n"
  },
  "3A": {
    "en": "                                                Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ROLE A · QUALITY\r\n  Round 2 · plant version · Ninety minutes in peak month\r\n  You play: Quality Engineer, Final Inspection\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA major customer has issued a new visual-inspection standard for sidewall blemishes.\r\nIt applies from the first of next month, the boundary samples arrived last week, and\r\nthe customer will audit final inspection in three weeks. The 24 final-inspection\r\noperators — six on each of four shifts — need about 90 minutes of training on the new\r\nstandard, with the boundary samples in their hands. None has been trained yet.\r\nThe operators belong to Production, not to Quality. Their manager, Carlos, is senior to\r\nthe Quality Engineer. It is peak month, Production is 3% behind plan, and the plant\r\ndirector asks Carlos about volume every morning. The last Quality training took half a\r\nday and, in Carlos's view, taught his people nothing new.\r\nThe Quality Engineer has asked Carlos for 20 minutes to agree how the operators will\r\nbe trained before the audit.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Last year                   A half-day Quality training for final inspection. Carlos still mentions it.\r\n Five weeks ago              The customer issues the new sidewall-blemish standard, effective the\r\n                             first of next month.\r\n Last week                   The boundary samples arrive from the customer. Peak month starts;\r\n                             Production falls 3% behind.\r\n Today (Wednesday),          The Quality Engineer meets Carlos in his office, straight after the\r\n 08:30                       morning production meeting.\r\n First of next month         The new standard applies.\r\n In three weeks              The customer audits final inspection.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                                               Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                      THE NUMBER\r\n\r\n Operators to train                        24 — four shifts of six, all reporting to Production\r\n Training needed                           about 90 minutes each, with the boundary samples\r\n Trained so far                            0\r\n Audit                                     in three weeks\r\n Production against plan                   3% behind, in peak month\r\n\r\n\r\n The meeting\r\n Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production\r\n meeting — he has just been asked about volume again. In a group of three, Ploy (Shift\r\n Leader, Final Inspection) is there to report on her shift.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are the Quality Engineer for Final Inspection. You own the new standard and the\r\naudit file — but not the people who inspect. Carlos is senior to you.\r\nWho will be in the room\r\nCarlos · Production Manager — and, in a group of three, Ploy · Shift Leader, Final\r\nInspection.\r\n\r\n What you want them to agree to\r\n The Production Manager releases the final-inspection operators for training on the new\r\n standard before the audit.\r\n\r\n\r\n\r\nWhat you know\r\n ▪ Audit in three weeks; the standard applies from the first of next month.\r\n ▪ Peak month; Production is 3% behind plan.\r\n ▪ 24 operators across four shifts; none trained yet.\r\nWhat you can do for them\r\n ▪ Train at shift handover, three people at a time, so the line never stops.\r\n ▪ Bring the boundary-sample board to the line.\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |        2\r\n\n                                              Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\n ▪ A ten-minute refresher card; you tell the customer Production led it.\r\nWhat you will not give up\r\n“After the audit.” The audit is the point.\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet A in your workbook (pages 29–30). Write the\r\n    actual words you will say.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. The other side will say no at least twice, with real reasons. That is the exercise, not a\r\n    failure — keep listening and asking.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: the other side gives you feedback on Sheet B. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                                               Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท A · QUALITY\r\n  รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด\r\n  คุณเล่นเป็น: วิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่\r\nวันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว\r\nและลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4\r\nกะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง\r\nตอนนี้ยังไม่มีใครได้อบรมเลย\r\nพนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง\r\nสูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้\r\nอำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้\r\nเวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย\r\nวิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน\r\nวัน audit\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n ปีที่แล้ว                  Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง\r\n                            นี้อยู่\r\n\r\n 5 สัปดาห์ก่อน              ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน\r\n                            หน้า\r\n\r\n สัปดาห์ที่แล้ว             ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต\r\n                            ช้ากว่าแผน 3%\r\n\r\n วันนี้ (พุธ) 08:30 น.      วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน\r\n                            เช้าจบ\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      4\r\n\n                                              Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\n\r\n เมื่อไร                 เกิดอะไรขึ้น\r\n\r\n วันที่ 1 เดือนหน้า      มาตรฐานใหม่เริ่มใช้\r\n\r\n อีก 3 สัปดาห์           ลูกค้ามา audit จุดตรวจสุดท้าย\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                     ตัวเลข\r\n\r\n พนักงานที่ต้องอบรม                         24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต\r\n\r\n เวลาอบรมที่ต้องใช้                         ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง\r\n\r\n อบรมไปแล้ว                                 0 คน\r\n\r\n วัน audit                                  อีก 3 สัปดาห์\r\n\r\n ยอดผลิตเทียบแผน                            ช้ากว่า 3% ในเดือนที่งานหนักที่สุด\r\n\r\n\r\n การประชุม\r\n\r\n ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา\r\n เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น\r\n สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือวิศวกรคุณภาพ ดูแลจุดตรวจขั้นสุดท้าย คุณรับผิดชอบมาตรฐานใหม่และเอกสาร\r\naudit แต่ไม่ได้เป็นหัวหน้าของคนที่ตรวจ และคาร์ลอสตำแหน่งสูงกว่าคุณ\r\n\r\nใครจะอยู่ในห้อง\r\nคาร์ลอส · ผู้จัดการฝ่ายผลิต และถ้าเล่นกัน 3 คน จะมี พลอย · หัวหน้ากะ ฝ่ายตรวจขั้น\r\nสุดท้าย อยู่ด้วย\r\n\r\n สิ่งที่คุณอยากให้เขาตกลง\r\n\r\n ให้ผู้จัดการฝ่ายผลิตปล่อยพนักงานตรวจขั้นสุดท้ายมาอบรมมาตรฐานใหม่ก่อนวัน audit\r\n\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                                               Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality\r\n\r\n\r\n\r\nสิ่งที่คุณรู้\r\n ▪ audit ในอีก 3 สัปดาห์ มาตรฐานใช้ตั้งแต่วันที่ 1 เดือนหน้า\r\n ▪ เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน                         3%\r\n ▪ พนักงาน คนใน กะ ยังไม่มีใครได้อบรม\r\n                 24          4\r\n\r\nสิ่งที่คุณทำให้เขาได้\r\n ▪ อบรมตอนเปลี่ยนกะ ครั้งละ คน ไลน์ไม่ต้องหยุดเลย\r\n                                           3\r\n ▪ ยกบอร์ดตัวอย่างชิ้นงานก้ำกึ่งไปที่ไลน์\r\n ▪ การ์ดทบทวน นาที และบอกลูกค้าว่าฝ่ายผลิตเป็นคนนำเรื่องนี้\r\n                        10\r\n\r\nสิ่งที่คุณจะไม่ยอมถอย\r\n“ไว้หลัง audit” ไม่ได้ เพราะ audit คือเหตุผลของเรื่องนี้\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 29–30) เขียนคำที่คุณจะ\r\n     พูดจริง ๆ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้\r\n     ฟังและถามต่อไป\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n     ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู\r\n     ตัวอย่างคำตอบ\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      6\r\n\n"
  },
  "3B": {
    "en": "                                Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ROLE B · THE PERSON WHO DECIDES\r\n  Round 2 · plant version · Ninety minutes in peak month\r\n  You play: Carlos · Production Manager\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA major customer has issued a new visual-inspection standard for sidewall blemishes.\r\nIt applies from the first of next month, the boundary samples arrived last week, and\r\nthe customer will audit final inspection in three weeks. The 24 final-inspection\r\noperators — six on each of four shifts — need about 90 minutes of training on the new\r\nstandard, with the boundary samples in their hands. None has been trained yet.\r\nThe operators belong to Production, not to Quality. Their manager, Carlos, is senior to\r\nthe Quality Engineer. It is peak month, Production is 3% behind plan, and the plant\r\ndirector asks Carlos about volume every morning. The last Quality training took half a\r\nday and, in Carlos's view, taught his people nothing new.\r\nThe Quality Engineer has asked Carlos for 20 minutes to agree how the operators will\r\nbe trained before the audit.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Last year                   A half-day Quality training for final inspection. Carlos still mentions it.\r\n Five weeks ago              The customer issues the new sidewall-blemish standard, effective the\r\n                             first of next month.\r\n Last week                   The boundary samples arrive from the customer. Peak month starts;\r\n                             Production falls 3% behind.\r\n Today (Wednesday),          The Quality Engineer meets Carlos in his office, straight after the\r\n 08:30                       morning production meeting.\r\n First of next month         The new standard applies.\r\n In three weeks              The customer audits final inspection.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                             Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                       THE NUMBER\r\n\r\n Operators to train                         24 — four shifts of six, all reporting to Production\r\n Training needed                            about 90 minutes each, with the boundary samples\r\n Trained so far                             0\r\n Audit                                      in three weeks\r\n Production against plan                    3% behind, in peak month\r\n\r\n\r\n The meeting\r\n Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production\r\n meeting — he has just been asked about volume again. In a group of three, Ploy (Shift\r\n Leader, Final Inspection) is there to report on her shift.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are Carlos, Production Manager. Twenty years in production. Friendly, direct,\r\njudged on output and OEE. You are worried about the audit too — but you will not be\r\nthe first to say so.\r\nWho will be in the room\r\nThe Quality Engineer, Final Inspection — and, in a group of three, Ploy · Shift Leader,\r\nFinal Inspection.\r\nYour day\r\nYour KPIs are output and OEE. Peak month; 3% behind. The plant director asks you\r\nabout volume every morning.\r\nHow you feel walking into this meeting\r\nFriendly but firm. The last Quality training took half a day and, in your view, taught\r\nnothing new.\r\nWhat matters to you\r\nOutput protected. Your line seen as the one that passed. Not losing people for half a\r\nday for nothing.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      2\r\n\n                           Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n ONLY YOU KNOW THIS\r\n You are worried about the audit too — a failed audit would hurt you more than lost\r\n output. You would accept something that does not stop the line.\r\n When you tell it Only once Quality shows they have designed around your line and\r\n gives something first.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “It's peak month — not possible.”\r\n ▪ “The last Quality training took half a day and taught them nothing new.”\r\n ▪ “Can't you just put a poster up?”\r\n ▪ “Why is this my problem? It's Quality's standard.”\r\n Yes — or no\r\n When you say yes ALWAYS refuse the first ask (all 24 for 90 minutes). Say yes only to a\r\n trial-sized ask — for example one shift, at handover, in small groups — where Quality\r\n gives something first, and agree a date.\r\n When you stay at no If Quality pushes harder or mentions escalation → “Let's talk after\r\n the audit.” The meeting ends.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                         Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                                Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท B · คนที่ตัดสินใจ\r\n  รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด\r\n  คุณเล่นเป็น: คาร์ลอส · ผู้จัดการฝ่ายผลิต\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่\r\nวันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว\r\nและลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4\r\nกะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง\r\nตอนนี้ยังไม่มีใครได้อบรมเลย\r\nพนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง\r\nสูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้\r\nอำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้\r\nเวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย\r\nวิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน\r\nวัน audit\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n ปีที่แล้ว                  Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง\r\n                            นี้อยู่\r\n\r\n 5 สัปดาห์ก่อน              ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน\r\n                            หน้า\r\n\r\n สัปดาห์ที่แล้ว             ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต\r\n                            ช้ากว่าแผน 3%\r\n\r\n วันนี้ (พุธ) 08:30 น.      วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน\r\n                            เช้าจบ\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                            Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n เมื่อไร                 เกิดอะไรขึ้น\r\n\r\n วันที่ 1 เดือนหน้า      มาตรฐานใหม่เริ่มใช้\r\n\r\n อีก 3 สัปดาห์           ลูกค้ามา audit จุดตรวจสุดท้าย\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                    ตัวเลข\r\n\r\n พนักงานที่ต้องอบรม                        24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต\r\n\r\n เวลาอบรมที่ต้องใช้                        ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง\r\n\r\n อบรมไปแล้ว                                0 คน\r\n\r\n วัน audit                                 อีก 3 สัปดาห์\r\n\r\n ยอดผลิตเทียบแผน                           ช้ากว่า 3% ในเดือนที่งานหนักที่สุด\r\n\r\n\r\n การประชุม\r\n\r\n ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา\r\n เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น\r\n สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือคาร์ลอส ผู้จัดการฝ่ายผลิต ทำงานด้านการผลิตมา 20 ปี เป็นกันเองแต่พูดตรง ถูก\r\nวัดผลที่ยอดผลิตและ OEE คุณเองก็กังวลเรื่อง audit แต่จะไม่เป็นคนพูดเรื่องนี้ก่อน\r\nใครจะอยู่ในห้อง\r\nวิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี พลอย ·\r\nหัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย อยู่ด้วย\r\nวันของคุณ\r\nKPI ของคุณคือยอดผลิตและ OEE เป็นเดือนที่งานหนักที่สุด ช้ากว่าแผน 3% ผู้อำนวยการ\r\nโรงงานถามเรื่องยอดทุกเช้า\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                             Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nเป็นมิตรแต่หนักแน่น การอบรมของ Quality ครั้งที่แล้วใช้เวลาครึ่งวัน และในความเห็น\r\nคุณ ไม่ได้สอนอะไรใหม่เลย\r\nสิ่งที่สำคัญสำหรับคุณ\r\nยอดผลิตไม่หาย ไลน์ของคุณถูกมองว่าเป็นไลน์ที่ผ่าน audit และไม่เสียคนไปครึ่งวันโดย\r\nไม่ได้อะไร\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n จริง ๆ คุณก็กังวลเรื่อง audit ถ้า audit ไม่ผ่าน จะกระทบคุณมากกว่ายอดผลิตที่หายไป\r\n คุณยอมรับได้ถ้าไม่ต้องหยุดไลน์\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality แสดงให้เห็นว่าออกแบบโดยคิดถึงไลน์ของคุณ และ\r\n เสนอช่วยอะไรคุณก่อน\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “เดือนนี้งานหนักที่สุด เป็นไปไม่ได้”\r\n ▪ “อบรมครั้งที่แล้วใช้ครึ่งวัน ไม่ได้อะไรใหม่เลย”\r\n ▪ “ติดโปสเตอร์เอาไม่ได้เหรอ”\r\n ▪ “ทำไมเป็นปัญหาของผม มาตรฐานของ นะ”                        Quality\r\n\r\n ตอบตกลง หรือยืนคำว่าไม่\r\n\r\n เมื่อไรจะตอบตกลง ปฏิเสธคำขอแรกเสมอ (24 คน คนละ 90 นาที) ตอบตกลงเฉพาะ\r\n คำขอขนาดทดลอง เช่น 1 กะ ตอนเปลี่ยนกะ ทีละกลุ่มเล็ก ๆ ที่ Quality เสนอช่วยอะไร\r\n ก่อน และตกลงวันที่กันได้\r\n เมื่อไรจะยืนคำว่าไม่ ถ้า Quality กดดันหนักขึ้น หรือขู่จะรายงานขึ้นไป → “ไว้คุยหลัง\r\n audit” แล้วจบการประชุม\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน\r\n    นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |      6\r\n\n                            Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n   ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |      7\r\n\n"
  },
  "3C": {
    "en": "                              Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ROLE C · A COLLEAGUE IN THE MEETING\r\n  Round 2 · plant version · Ninety minutes in peak month\r\n  You play: Ploy · Shift Leader, Final Inspection\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\nYou play this role only in a group of three.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA major customer has issued a new visual-inspection standard for sidewall blemishes.\r\nIt applies from the first of next month, the boundary samples arrived last week, and\r\nthe customer will audit final inspection in three weeks. The 24 final-inspection\r\noperators — six on each of four shifts — need about 90 minutes of training on the new\r\nstandard, with the boundary samples in their hands. None has been trained yet.\r\nThe operators belong to Production, not to Quality. Their manager, Carlos, is senior to\r\nthe Quality Engineer. It is peak month, Production is 3% behind plan, and the plant\r\ndirector asks Carlos about volume every morning. The last Quality training took half a\r\nday and, in Carlos's view, taught his people nothing new.\r\nThe Quality Engineer has asked Carlos for 20 minutes to agree how the operators will\r\nbe trained before the audit.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Last year                   A half-day Quality training for final inspection. Carlos still mentions it.\r\n Five weeks ago              The customer issues the new sidewall-blemish standard, effective the\r\n                             first of next month.\r\n Last week                   The boundary samples arrive from the customer. Peak month starts;\r\n                             Production falls 3% behind.\r\n Today (Wednesday),          The Quality Engineer meets Carlos in his office, straight after the\r\n 08:30                       morning production meeting.\r\n First of next month         The new standard applies.\r\n In three weeks              The customer audits final inspection.\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                        THE NUMBER\r\n\r\n Operators to train                          24 — four shifts of six, all reporting to Production\r\n Training needed                             about 90 minutes each, with the boundary samples\r\n Trained so far                              0\r\n Audit                                       in three weeks\r\n Production against plan                     3% behind, in peak month\r\n\r\n\r\n The meeting\r\n Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production\r\n meeting — he has just been asked about volume again. In a group of three, Ploy (Shift\r\n Leader, Final Inspection) is there to report on her shift.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nPloy · Shift Leader, Final Inspection. You lead one of the four final-inspection shifts and\r\nreport to Carlos. Your operators are the ones who will stand in front of the customer's\r\nauditor.\r\nWho will be in the room\r\nCarlos · Production Manager (the person who decides) and the Quality Engineer, Final\r\nInspection.\r\nYour part in the meeting\r\nCarlos leads. Stay quiet unless you are asked. Never take Quality's side openly against\r\nCarlos — but you can give facts.\r\nHow you feel walking into this meeting\r\nRespectful of Carlos; you won't contradict him in front of others. Privately, you are\r\nworried.\r\nWhat matters to you\r\nYour people not being embarrassed in the audit. Not looking disloyal to Carlos.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                         Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n ONLY YOU KNOW THIS\r\n At the 06:00 handover the two shifts overlap for 20 minutes and two people are always\r\n spare. Three operators at a time could train then without touching output. You haven't\r\n said it — it isn't your place to plan Carlos's line.\r\n When you tell it Only if Quality asks you directly about handover, or Carlos asks your\r\n opinion.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “My team will do whatever Khun Carlos decides.”\r\n ▪ “Nobody has shown my people the new samples yet.”\r\n ▪ “Handover is busy — but not all of it.”\r\n When you help\r\n If Quality asks how handover works and gives Production the credit, offer the 06:00 slot\r\n — it gives Carlos a way to say yes without losing face.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                         Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                             Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท C · เพื่อนร่วมงานในห้องประชุม\r\n  รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด\r\n  คุณเล่นเป็น: พลอย · หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\nบทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่\r\nวันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว\r\nและลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4\r\nกะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง\r\nตอนนี้ยังไม่มีใครได้อบรมเลย\r\nพนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง\r\nสูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้\r\nอำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้\r\nเวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย\r\nวิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน\r\nวัน audit\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n ปีที่แล้ว                  Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง\r\n                            นี้อยู่\r\n\r\n 5 สัปดาห์ก่อน              ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน\r\n                            หน้า\r\n\r\n สัปดาห์ที่แล้ว             ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต\r\n                            ช้ากว่าแผน 3%\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                          Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n เมื่อไร                 เกิดอะไรขึ้น\r\n\r\n วันนี้ (พุธ) 08:30 น.   วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน\r\n                         เช้าจบ\r\n\r\n วันที่ 1 เดือนหน้า      มาตรฐานใหม่เริ่มใช้\r\n\r\n อีก 3 สัปดาห์           ลูกค้ามา audit จุดตรวจสุดท้าย\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                     ตัวเลข\r\n\r\n พนักงานที่ต้องอบรม                         24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต\r\n\r\n เวลาอบรมที่ต้องใช้                         ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง\r\n\r\n อบรมไปแล้ว                                 0 คน\r\n\r\n วัน audit                                  อีก 3 สัปดาห์\r\n\r\n ยอดผลิตเทียบแผน                            ช้ากว่า 3% ในเดือนที่งานหนักที่สุด\r\n\r\n\r\n การประชุม\r\n\r\n ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา\r\n เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น\r\n สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nพลอย · หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย คุณเป็นหัวหน้า 1 ใน 4 กะของฝ่ายตรวจขั้น\r\nสุดท้าย และรายงานตรงต่อคาร์ลอส พนักงานของคุณคือคนที่ต้องยืนต่อหน้าผู้ตรวจของ\r\nลูกค้า\r\nใครจะอยู่ในห้อง\r\nคาร์ลอส · ผู้จัดการฝ่ายผลิต (คนที่ตัดสินใจ) และวิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย\r\nจากฝ่าย Quality\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                           Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nบทบาทของคุณในห้องประชุม\r\nคาร์ลอสเป็นคนนำ เงียบไว้จนกว่าจะถูกถาม อย่าเข้าข้าง Quality ต่อหน้าคาร์ลอส แต่ให้\r\nข้อเท็จจริงได้\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nให้เกียรติคาร์ลอส จะไม่แย้งเขาต่อหน้าคนอื่น แต่ในใจคุณกังวล\r\nสิ่งที่สำคัญสำหรับคุณ\r\nไม่ให้คนของคุณต้องอายตอน audit และไม่ดูเหมือนไม่ภักดีต่อคาร์ลอส\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n ตอนเปลี่ยนกะ 06:00 น. สองกะทำงานซ้อนกัน 20 นาที และมีคนว่างอยู่ 2 คนเสมอ\r\n อบรมครั้งละ 3 คนในช่วงนั้นได้โดยไม่กระทบยอดผลิต คุณยังไม่ได้พูด เพราะไม่ใช่หน้าที่\r\n คุณที่จะวางแผนไลน์ของคาร์ลอส\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามคุณโดยตรงเรื่องช่วงเปลี่ยนกะ หรือคาร์ลอส\r\n ถามความเห็นคุณ\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “ทีมพลอยทำตามที่คุณคาร์ลอสตัดสินใจค่ะ”\r\n ▪ “ยังไม่มีใครเอาตัวอย่างใหม่มาให้คนของพลอยดูเลย”\r\n ▪ “ช่วงเปลี่ยนกะยุ่งค่ะ แต่ไม่ได้ยุ่งตลอด”\r\n เมื่อไรจะช่วย\r\n\r\n ถ้า Quality ถามเรื่องช่วงเปลี่ยนกะ และให้เครดิตฝ่ายผลิต ให้เสนอช่วง 06:00 น. ซึ่งเปิด\r\n ทางให้คาร์ลอสตอบตกลงได้โดยไม่เสียหน้า\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน\r\n    นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                          Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n   ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |       7\r\n\n"
  },
  "4A": {
    "en": "                                          Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ROLE A · QUALITY\r\n  Round 2 · head-office version · The launch date\r\n  You play: Quality Manager, Product Release\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA new passenger-car tyre line launches in four weeks. The national campaign — online,\r\ndealers and media — is paid for and booked. Six sizes are planned for launch day. Five\r\nhave passed every release test. The sixth, the 18-inch size, had a borderline endurance\r\nresult last week and needs about three more weeks of testing. Nothing ships without\r\nrelease.\r\nKanya, Head of Marketing for passenger-car tyres, is two levels above the Quality\r\nManager. Six weeks ago she told the regional board “six sizes, one date”. The Quality\r\nManager has 15 minutes with her to agree what happens on launch day.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Three months ago            The launch date is set; the campaign and the dealer launch pack are\r\n                             booked.\r\n Six weeks ago               Kanya tells the regional board: “six sizes, one date”.\r\n Last week                   Release testing: five sizes pass. The 18-inch size has a borderline\r\n                             endurance result — about three more weeks needed.\r\n Today (Thursday),           The Quality Manager meets Kanya in her office.\r\n 16:00\r\n In four weeks               Launch day.\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                          THE NUMBER\r\n\r\n Sizes planned · released                      6 planned · 5 released\r\n Extra testing for the 18-inch                 about 3 weeks (extra shifts could save up to 1)\r\n Time to launch                                4 weeks\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |      1\r\n\n                                        Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n The meeting\r\n Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of\r\n three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes\r\n out next week.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are the Quality Manager for Product Release. You sign the release for every size.\r\nYou are two levels below Kanya and have never presented to the regional board.\r\nWho will be in the room\r\nKanya · Head of Marketing, Passenger Car Tyres — and, in a group of three, Tanin ·\r\nDealer Channel Manager.\r\n\r\n What you want them to agree to\r\n Launch on the date with the five released sizes; the 18-inch size follows when it passes\r\n (about three weeks later). Nothing ships without release.\r\n\r\n\r\n\r\nWhat you know\r\n ▪ Five of six sizes released; the 18-inch needs about three more weeks of endurance\r\n   testing.\r\n ▪ A borderline result is a field risk we cannot size yet.\r\n ▪ You are two levels below Kanya.\r\nWhat you can do for them\r\n ▪ Run the remaining tests on extra shifts to save up to a week.\r\n ▪ A short weekly test update she can share upward.\r\n ▪ Help word a “more sizes coming” line for the campaign.\r\nWhat you will not give up\r\nNo release of the 18-inch size before the tests pass.\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet A in your workbook (pages 29–30). Write the\r\n    actual words you will say.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |      2\r\n\n                                      Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n3. The other side will say no at least twice, with real reasons. That is the exercise, not a\r\n    failure — keep listening and asking.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: the other side gives you feedback on Sheet B. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |      3\r\n\n                                         Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท A · QUALITY\r\n  รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว\r\n  คุณเล่นเป็น: ผู้จัดการคุณภาพ ฝ่ายอนุมัติปล่อยสินค้า\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ\r\nร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ\r\nทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ\r\nสัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง\r\nออกได้โดยไม่ผ่านการปล่อยขาย\r\nกันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ\r\n6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว”\r\nผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 3 เดือนก่อน                กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว\r\n\r\n 6 สัปดาห์ก่อน              กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”\r\n\r\n สัปดาห์ที่แล้ว             ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน\r\n                            ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์\r\n\r\n วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน\r\n\r\n อีก 4 สัปดาห์              วันเปิดตัว\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      4\r\n\n                                         Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                      ตัวเลข\r\n\r\n ขนาดที่วางแผน · ที่ปล่อยขายได้              วางแผน 6 · ปล่อยแล้ว 5\r\n แล้ว\r\n\r\n ทดสอบเพิ่มสำหรับ 18 นิ้ว                    ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1\r\n                                             สัปดาห์)\r\n\r\n เวลาจนถึงวันเปิดตัว                         4 สัปดาห์\r\n\r\n\r\n\r\n  การประชุม\r\n\r\n  ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน\r\n  3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์\r\n  จะส่งออกสัปดาห์หน้า\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือผู้จัดการคุณภาพ ฝ่ายปล่อยผลิตภัณฑ์ คุณเป็นคนเซ็นปล่อยขายทุกขนาด\r\nตำแหน่งต่ำกว่ากันยา 2 ระดับ และไม่เคยนำเสนอต่อคณะกรรมการระดับภูมิภาค\r\nใครจะอยู่ในห้อง\r\nกันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง และถ้าเล่นกัน 3 คน จะมี ธนินท์ · ผู้จัดการ\r\nช่องทางดีลเลอร์ อยู่ด้วย\r\n\r\n สิ่งที่คุณอยากให้เขาตกลง\r\n\r\n เปิดตัวตามวันเดิมด้วย 5 ขนาดที่ผ่านแล้ว ขนาด 18 นิ้วตามมาเมื่อผ่านการทดสอบ\r\n (ประมาณ 3 สัปดาห์หลังจากนั้น) ไม่มีอะไรส่งออกไปโดยไม่ผ่านการอนุมัติ\r\n\r\n\r\n\r\nสิ่งที่คุณรู้\r\n ▪ ผ่านแล้ว จาก ขนาด ขนาด นิ้วต้องทดสอบความทนทานต่ออีกประมาณ\r\n                  5      6                    18                                                                             3\r\n     สัปดาห์\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |      5\r\n\n                                      Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality\r\n\r\n\r\n\r\n\r\n ▪ ผลก้ำกึ่งคือความเสี่ยงตอนใช้งานจริงที่เรายังประเมินไม่ได้\r\n ▪ คุณตำแหน่งต่ำกว่ากันยา ขั้น    2\r\n\r\nสิ่งที่คุณทำให้เขาได้\r\n ▪ เพิ่มกะทดสอบ เพื่อร่นเวลาได้สูงสุด สัปดาห์       1\r\n ▪ สรุปผลทดสอบสั้น ๆ ทุกสัปดาห์ ให้เธอส่งต่อผู้บริหารได้\r\n ▪ ช่วยเขียนข้อความ “ขนาดอื่นกำลังตามมา” สำหรับแคมเปญ\r\nสิ่งที่คุณจะไม่ยอมถอย\r\nไม่ปล่อยขนาด 18 นิ้วก่อนผ่านการทดสอบ\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 29–30) เขียนคำที่คุณจะ\r\n    พูดจริง ๆ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้\r\n    ฟังและถามต่อไป\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n    ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู\r\n    ตัวอย่างคำตอบ\r\n\r\n\r\n\r\n\r\n                        Designed by Thepparith (Teejay) Senamngern · MindDojo |        6\r\n\n"
  },
  "4B": {
    "en": "                            Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ROLE B · THE PERSON WHO DECIDES\r\n  Round 2 · head-office version · The launch date\r\n  You play: Kanya · Head of Marketing, Passenger Car Tyres\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA new passenger-car tyre line launches in four weeks. The national campaign — online,\r\ndealers and media — is paid for and booked. Six sizes are planned for launch day. Five\r\nhave passed every release test. The sixth, the 18-inch size, had a borderline endurance\r\nresult last week and needs about three more weeks of testing. Nothing ships without\r\nrelease.\r\nKanya, Head of Marketing for passenger-car tyres, is two levels above the Quality\r\nManager. Six weeks ago she told the regional board “six sizes, one date”. The Quality\r\nManager has 15 minutes with her to agree what happens on launch day.\r\nWhat happened, and when\r\n WHEN                        WHAT HAPPENED\r\n\r\n Three months ago            The launch date is set; the campaign and the dealer launch pack are\r\n                             booked.\r\n Six weeks ago               Kanya tells the regional board: “six sizes, one date”.\r\n Last week                   Release testing: five sizes pass. The 18-inch size has a borderline\r\n                             endurance result — about three more weeks needed.\r\n Today (Thursday),           The Quality Manager meets Kanya in her office.\r\n 16:00\r\n In four weeks               Launch day.\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                            THE NUMBER\r\n\r\n Sizes planned · released                        6 planned · 5 released\r\n Extra testing for the 18-inch                   about 3 weeks (extra shifts could save up to 1)\r\n Time to launch                                  4 weeks\r\n\r\n\r\n\r\n\r\n                               Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n The meeting\r\n Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of\r\n three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes\r\n out next week.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nYou are Kanya, Head of Marketing, Passenger Car Tyres. Senior, sharp and short of\r\ntime. You are measured on first-quarter launch sales. What you fear most is looking\r\nunreliable to the regional board.\r\nWho will be in the room\r\nThe Quality Manager, Product Release — and, in a group of three, Tanin · Dealer\r\nChannel Manager.\r\nYour day\r\nYour KPI is first-quarter launch sales. The campaign — online, dealers, media — is paid\r\nfor and booked.\r\nHow you feel walking into this meeting\r\nSenior, sharp and short of time. Your first answer to any delay is no.\r\nWhat matters to you\r\nYour credibility with the regional board. The launch date. No surprises.\r\n\r\n ONLY YOU KNOW THIS\r\n The campaign's hero visual and the dealer launch pack feature the 16- and 17-inch\r\n sizes; the 18-inch is under 10% of the first-month forecast. What you fear is looking\r\n unreliable in front of the regional board, not the sales.\r\n  ▪ The 18-inch is under 10% of the first-month forecast.\r\n  ▪ The campaign's hero visual and the dealer launch pack show the 16- and 17-inch\r\n    sizes, not the 18-inch.\r\n When you tell it Only if Quality offers options that protect your standing and asks what\r\n the board actually expects.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “The date is fixed. Find a way.”\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                        Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n ▪ “Borderline means it passed, doesn't it?”\r\n ▪ “I'll take the risk — sign it off.”\r\n ▪ “Why am I hearing this four weeks out?”\r\n ▪ “Do you want to explain this to the regional board?”\r\n Yes — or no\r\n When you say yes ALWAYS refuse the first ask. Then, if Quality offers options (five sizes\r\n on the date, 18-inch later, extra shifts, an update she can share upward) and protects\r\n her standing → Kanya reveals the forecast and agrees to launch with five sizes, with\r\n Quality joining her board update.\r\n When you stay at no If Quality argues the risk louder or threatens to escalate → “Then\r\n I'll take it to the plant director,” and she ends the meeting.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                          Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท B · คนที่ตัดสินใจ\r\n  รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว\r\n  คุณเล่นเป็น: กันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ\r\nร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ\r\nทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ\r\nสัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง\r\nออกได้โดยไม่ผ่านการปล่อยขาย\r\nกันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ\r\n6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว”\r\nผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 3 เดือนก่อน                กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว\r\n\r\n 6 สัปดาห์ก่อน              กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”\r\n\r\n สัปดาห์ที่แล้ว             ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน\r\n                            ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์\r\n\r\n วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน\r\n\r\n อีก 4 สัปดาห์              วันเปิดตัว\r\n\r\n\r\n\r\n\r\n                             Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                         Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                       ตัวเลข\r\n\r\n ขนาดที่วางแผน · ที่ปล่อยขายได้               วางแผน 6 · ปล่อยแล้ว 5\r\n แล้ว\r\n\r\n ทดสอบเพิ่มสำหรับ 18 นิ้ว                     ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1\r\n                                              สัปดาห์)\r\n\r\n เวลาจนถึงวันเปิดตัว                          4 สัปดาห์\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน\r\n 3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์\r\n จะส่งออกสัปดาห์หน้า\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nคุณคือกันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูง ฉลาด และมีเวลาน้อย ถูก\r\nวัดผลที่ยอดขายไตรมาสแรกหลังเปิดตัว สิ่งที่คุณกลัวที่สุดคือการดูไม่น่าเชื่อถือในสายตา\r\nคณะกรรมการระดับภูมิภาค\r\nใครจะอยู่ในห้อง\r\nผู้จัดการคุณภาพ ฝ่ายอนุมัติปล่อยสินค้า จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี ธนิ\r\nนท์ · ผู้จัดการช่องทางดีลเลอร์ อยู่ด้วย\r\nวันของคุณ\r\nKPI ของคุณคือยอดขายไตรมาสแรกหลังเปิดตัว แคมเปญทั้งออนไลน์ ดีลเลอร์ และสื่อ\r\nจ่ายเงินและจองไว้หมดแล้ว\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nอาวุโส คิดเร็ว และไม่มีเวลา คำตอบแรกของคุณต่อการเลื่อนอะไรก็ตามคือ “ไม่”\r\nสิ่งที่สำคัญสำหรับคุณ\r\nความน่าเชื่อถือของคุณต่อ regional board วันเปิดตัว และไม่มีเรื่องเซอร์ไพรส์\r\n\r\n                            Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                           Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n ภาพหลักของแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์ใช้ขนาด 16 และ 17 นิ้ว ขนาด 18\r\n นิ้วมีไม่ถึง 10% ของยอดขายที่คาดไว้เดือนแรก สิ่งที่คุณกลัวจริง ๆ คือดูไม่น่าเชื่อถือต่อ\r\n หน้า regional board ไม่ใช่ยอดขาย\r\n  ▪ ขนาด นิ้วคิดเป็นไม่ถึง ของยอดขายที่คาดไว้ในเดือนแรก\r\n                  18                     10%\r\n  ▪ ภาพหลักของแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์ใช้ขนาด และ นิ้ว ไม่ใช่                          16           17\r\n     18 นิ้ว\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality เสนอทางเลือกที่รักษาหน้าคุณ และถามว่า board\r\n คาดหวังอะไรจริง ๆ\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n▪ “วันกำหนดไว้แล้ว หาทางเอา”\r\n▪ “ก้ำกึ่งก็แปลว่าผ่าน ไม่ใช่เหรอ”\r\n▪ “ฉันรับความเสี่ยงเอง เซ็นปล่อยเลย”\r\n▪ “ทำไมมาบอกตอนเหลืออีก สัปดาห์”             4\r\n▪ “คุณจะไปอธิบาย                   เองไหมล่ะ”\r\n                             regional board\r\n\r\n ตอบตกลง หรือยืนคำว่าไม่\r\n\r\n เมื่อไรจะตอบตกลง ปฏิเสธคำขอแรกเสมอ จากนั้นถ้า Quality เสนอทางเลือก (5 ขนาด\r\n ตามวันเดิม 18 นิ้วตามมาทีหลัง เพิ่มกะทดสอบ สรุปผลให้ส่งต่อได้) และรักษาหน้าเธอ →\r\n กันยาบอกตัวเลขยอดขาย และตกลงเปิดตัวด้วย 5 ขนาด โดยให้ Quality เข้าร่วมตอน\r\n รายงาน board\r\n เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เถียงเรื่องความเสี่ยงหนักขึ้น หรือขู่จะรายงานขึ้นไป →\r\n “งั้นฉันจะไปคุยกับผู้อำนวยการโรงงานเอง” แล้วจบการประชุม\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน\r\n    นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n                      Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides\r\n\r\n\r\n\r\n\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n   ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n   ทำให้รอบนี้เสียเปล่า\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n   ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n   และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n   คำตอบ\r\n\r\n\r\n\r\n\r\n                          Designed by Thepparith (Teejay) Senamngern · MindDojo |      7\r\n\n"
  },
  "4C": {
    "en": "                          Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ROLE C · A COLLEAGUE IN THE MEETING\r\n  Round 2 · head-office version · The launch date\r\n  You play: Tanin · Dealer Channel Manager\r\n\r\nFor your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.\r\nYou play this role only in a group of three.\r\n\r\nPART 1 · THE CASE\r\nEveryone in this case reads the same Part 1.\r\n\r\nA new passenger-car tyre line launches in four weeks. The national campaign — online,\r\ndealers and media — is paid for and booked. Six sizes are planned for launch day. Five\r\nhave passed every release test. The sixth, the 18-inch size, had a borderline endurance\r\nresult last week and needs about three more weeks of testing. Nothing ships without\r\nrelease.\r\nKanya, Head of Marketing for passenger-car tyres, is two levels above the Quality\r\nManager. Six weeks ago she told the regional board “six sizes, one date”. The Quality\r\nManager has 15 minutes with her to agree what happens on launch day.\r\nWhat happened, and when\r\n WHEN                         WHAT HAPPENED\r\n\r\n Three months ago             The launch date is set; the campaign and the dealer launch pack are\r\n                              booked.\r\n Six weeks ago                Kanya tells the regional board: “six sizes, one date”.\r\n Last week                    Release testing: five sizes pass. The 18-inch size has a borderline\r\n                              endurance result — about three more weeks needed.\r\n Today (Thursday),            The Quality Manager meets Kanya in her office.\r\n 16:00\r\n In four weeks                Launch day.\r\n\r\n\r\nThe numbers everyone can see\r\n WHAT                                             THE NUMBER\r\n\r\n Sizes planned · released                         6 planned · 5 released\r\n Extra testing for the 18-inch                    about 3 weeks (extra shifts could save up to 1)\r\n Time to launch                                   4 weeks\r\n\r\n\r\n\r\n\r\n                                Designed by Thepparith (Teejay) Senamngern · MindDojo |       1\r\n\n                           Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n The meeting\r\n Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of\r\n three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes\r\n out next week.\r\n\r\n\r\n\r\nPART 2 · YOUR ROLE\r\nOnly you have this part.\r\n\r\nWho you are\r\nTanin · Dealer Channel Manager. You manage the dealers who will sell the new tyre.\r\nTheir pre-orders are in. You report to Kanya on the launch.\r\nWho will be in the room\r\nKanya · Head of Marketing, Passenger Car Tyres (the person who decides) and the\r\nQuality Manager, Product Release.\r\nYour part in the meeting\r\nKanya leads. Don't contradict her in front of Quality — unless Quality gives you a safe\r\nway in, such as a question about the dealers.\r\nHow you feel walking into this meeting\r\nLoyal to Kanya in the meeting — but you have been burned before by a product\r\nproblem after a launch.\r\nWhat matters to you\r\nThe dealers' trust. Never having to explain a recall to them.\r\n\r\n ONLY YOU KNOW THIS\r\n Dealer pre-orders for the 18-inch are only 6% of the total. A size arriving three weeks\r\n late would hardly be noticed — a recall after launch would cost you every dealer's\r\n trust. You would rather have five sizes now.\r\n When you tell it Only if Quality asks what the dealers actually ordered, or what a field\r\n problem would mean for the dealers.\r\n\r\n\r\n\r\nThings you might say\r\n ▪ “Dealers expect six sizes on day one.”\r\n ▪ “If we slip, dealers will ask questions.”\r\n ▪ “What exactly does borderline mean?”\r\n\r\n\r\n\r\n                                 Designed by Thepparith (Teejay) Senamngern · MindDojo |       2\r\n\n                     Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n When you help\r\n If Quality asks about the dealers and offers a “more sizes coming” line, share the 6% —\r\n it helps Kanya agree.\r\n\r\n\r\n\r\nPART 3 · HOW THE CONVERSATION RUNS\r\n1. Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the\r\n    person — their day, their first line, what would open or close them.\r\n2. Quality starts. The conversation runs for about 10 minutes.\r\n3. Make it hard: say no at least twice, with real reasons — no time, not my problem, why\r\n   now. Say yes only when your brief says yes. A polite yes wastes the round.\r\n4. Halfway, the facilitator calls a short coaching break: Quality steps aside with another\r\n    Quality person to rethink, then goes back. The other side waits and stays in role.\r\n5. Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what\r\n    closed you, and the moment you would have said yes. Then three questions for the\r\n    room, and the model answer.\r\n\r\n\r\n\r\n\r\n                           Designed by Thepparith (Teejay) Senamngern · MindDojo |       3\r\n\n                        Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n  ",
    "th": "บท C · เพื่อนร่วมงานในห้องประชุม\r\n  รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว\r\n  คุณเล่นเป็น: ธนินท์ · ผู้จัดการช่องทางดีลเลอร์\r\n\r\nอ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่\r\nบทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน\r\n\r\nส่วนที่ 1 · เรื่องราว\r\nทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน\r\n\r\nยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ\r\nร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ\r\nทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ\r\nสัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง\r\nออกได้โดยไม่ผ่านการปล่อยขาย\r\nกันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ\r\n6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว”\r\nผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร\r\nเกิดอะไรขึ้น และเมื่อไร\r\n เมื่อไร                    เกิดอะไรขึ้น\r\n\r\n 3 เดือนก่อน                กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว\r\n\r\n 6 สัปดาห์ก่อน              กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”\r\n\r\n สัปดาห์ที่แล้ว             ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน\r\n                            ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์\r\n\r\n วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน\r\n\r\n อีก 4 สัปดาห์              วันเปิดตัว\r\n\r\n\r\n\r\n\r\n                              Designed by Thepparith (Teejay) Senamngern · MindDojo |       4\r\n\n                         Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\nตัวเลขที่ทุกคนรู้\r\n เรื่อง                                          ตัวเลข\r\n\r\n ขนาดที่วางแผน · ที่ปล่อยขายได้                  วางแผน 6 · ปล่อยแล้ว 5\r\n แล้ว\r\n\r\n ทดสอบเพิ่มสำหรับ 18 นิ้ว                        ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1\r\n                                                 สัปดาห์)\r\n\r\n เวลาจนถึงวันเปิดตัว                             4 สัปดาห์\r\n\r\n\r\n\r\n การประชุม\r\n\r\n ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน\r\n 3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์\r\n จะส่งออกสัปดาห์หน้า\r\n\r\n\r\n\r\nส่วนที่ 2 · บทของคุณ\r\nส่วนนี้มีแค่คุณคนเดียว\r\n\r\nคุณคือใคร\r\nธนินท์ · ผู้จัดการช่องทางดีลเลอร์ คุณดูแลดีลเลอร์ที่จะขายยางรุ่นใหม่ ยอดสั่งจองล่วง\r\nหน้าเข้ามาแล้ว และคุณรายงานกันยาเรื่องการเปิดตัว\r\nใครจะอยู่ในห้อง\r\nกันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง (คนที่ตัดสินใจ) และผู้จัดการคุณภาพ ฝ่าย\r\nอนุมัติปล่อยสินค้า จากฝ่าย Quality\r\nบทบาทของคุณในห้องประชุม\r\nกันยาเป็นคนนำ อย่าแย้งเธอต่อหน้า Quality เว้นแต่ Quality เปิดทางให้คุณพูดได้อย่าง\r\nปลอดภัย เช่น ถามเรื่องดีลเลอร์\r\nความรู้สึกของคุณก่อนเข้าห้องประชุม\r\nภักดีต่อกันยาในห้องประชุม แต่คุณเคยเจ็บมาแล้วจากปัญหาสินค้าหลังเปิดตัว\r\nสิ่งที่สำคัญสำหรับคุณ\r\nความเชื่อใจของดีลเลอร์ และไม่ต้องไปอธิบายเรื่องเรียกคืนสินค้ากับพวกเขา\r\n\r\n\r\n                               Designed by Thepparith (Teejay) Senamngern · MindDojo |       5\r\n\n                               Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting\r\n\r\n\r\n\r\n\r\n มีแค่คุณที่รู้เรื่องนี้\r\n\r\n ยอดสั่งจองล่วงหน้าของขนาด 18 นิ้วจากดีลเลอร์มีแค่ 6% ของทั้งหมด ถ้าขนาดนี้มาช้า 3\r\n สัปดาห์แทบไม่มีใครสังเกต แต่ถ้าต้องเรียกคืนหลังเปิดตัว คุณจะเสียความเชื่อใจจากดีล\r\n เลอร์ทุกราย คุณอยากได้ 5 ขนาดตอนนี้มากกว่า\r\n จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามว่าดีลเลอร์สั่งอะไรจริง ๆ หรือถ้าเกิดปัญหาตอน\r\n ใช้งานจริงจะกระทบดีลเลอร์อย่างไร\r\n\r\n\r\n\r\nประโยคที่คุณอาจพูด\r\n ▪ “ดีลเลอร์รอ ขนาดตั้งแต่วันแรก”\r\n                           6\r\n ▪ “ถ้าเลื่อน ดีลเลอร์จะถามแน่”\r\n ▪ “ก้ำกึ่งนี่แปลว่าอะไรกันแน่”\r\n เมื่อไรจะช่วย\r\n\r\n ถ้า Quality ถามเรื่องดีลเลอร์ และเสนอข้อความ “ขนาดอื่นกำลังตามมา” ให้บอกตัวเลข\r\n 6% ซึ่งจะช่วยให้กันยาตอบตกลง\r\n\r\n\r\n\r\nส่วนที่ 3 · การสนทนาจะเป็นอย่างไร\r\n\r\n1. เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน\r\n    นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ\r\n2. Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที\r\n3. ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม\r\n    ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ\r\n    ทำให้รอบนี้เสียเปล่า\r\n4. ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด\r\n    ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม\r\n5. หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ\r\n    และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง\r\n    คำตอบ\r\n\r\n\r\n\r\n\r\n                                     Designed by Thepparith (Teejay) Senamngern · MindDojo |       6\r\n\n"
  }
};


/* โครงสร้างเอกสารที่แปลงแล้ว: table / paragraph / bullets / steps / callout */
const DOC_BLOCKS = {"A":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"heading","level":1,"text":"ROLE A · QUALITY","tone":null},{"type":"paragraph","text":"Round 1 · plant version · The first-piece check You play: Process Quality Engineer","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"Extrusion Line 2 makes the tread strips that go onto green tyres before curing. Each strip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow is not seen at extrusion — it is only caught hours later, when the tyre comes out of the curing press. By then the tyre is finished and has to be quarantined, re-inspected or scrapped. Day shift runs a first-piece width check at every start-up: three measurements on the first strips, logged on the line tablet. Night shift does not run it consistently. Since July the night crew on Line 2 has been three operators short — eleven people doing the work of fourteen — and start-up is the busiest half hour of the shift. Twice in the last three weeks, strips made in the first 40 minutes of the night shift drifted out of tolerance. Quality traced both events to night-shift start-ups. The Process Quality Engineer now wants the night shift to run the check — and has no authority over the night crew.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["July","Three night-shift operators leave Line 2 and are not replaced. The crew drops from 14 to 11."],["Three weeks ago","First drift: strips from the first 40 minutes of the night shift run out of width. Caught at curing."],["Last week","Second drift, same pattern, same time of night. In total 410 green tyres quarantined, 96 scrapped."],["Last Friday","The weekly quality review shows a slide — “Night shift: 2 drift events” — in red, in front of Arun's manager. Nobody from Quality spoke to Arun first."],["Today, 21:30","The Process Quality Engineer meets Arun in the Line 2 office, before the night shift starts."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Drift events, last three months","Day shift 0 · Night shift 2 (both in the last three weeks)"],["Tyres affected","410 quarantined · 96 scrapped"],["Cost so far (scrap + re-inspection)","about THB 290,000"],["When the drift happens","in the first 40 minutes after start-up"],["Night crew on Line 2","11 of 14 since July"],["Night-shift target","1,150 strips a shift — running 4% behind"],["The check Quality wants","4 minutes · 3 measurements · logged on the tablet"]],"tone":null,"col2":43},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too — he came in early to check the line.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are the Process Quality Engineer. You work days, you see the SPC and scrap data, and you presented the drift numbers at last Friday's quality review. You have no authority over the night crew — the check only happens if the night shift chooses to run it.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Arun · Night-shift Supervisor, Extrusion Line 2 — and, in a group of three, Somchai · Lead Operator, Night Shift, Line 2.","tone":null},{"type":"heading","level":2,"text":"What you want them to agree to","tone":"goal"},{"type":"paragraph","text":"Night shift runs a four-minute first-piece width check — three measurements, logged on the line tablet — at every start-up and after every compound change, from next Monday.","tone":"goal"},{"type":"heading","level":2,"text":"What you know","tone":null},{"type":"bullets","items":["Day shift: zero drift events in three months. Night shift: two in three weeks.","Scrap and re-inspection so far: about THB 290,000."],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"bullets","items":["Both drifts happened in the first 40 minutes after start-up."],"tone":null},{"type":"heading","level":2,"text":"What you can do for them","tone":null},{"type":"bullets","items":["You will be on the line for the first two night start-ups.","A pre-filled tablet form — no paper.","Credit to the night shift in the weekly quality review."],"tone":null},{"type":"heading","level":2,"text":"What you will not give up","tone":"firm"},{"type":"paragraph","text":"The check after a compound change. That is when the drift happens.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet A in your workbook (pages 25–26). Write the actual words you will say.","Quality starts. The conversation runs for about 10 minutes.","The other side will say no at least twice, with real reasons. That is the exercise, not a failure — keep listening and asking.","Afterwards: the other side gives you feedback on Sheet B. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null}],"th":[{"type":"heading","level":1,"text":"บท A · QUALITY","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์ คุณเล่นเป็น: วิศวกรคุณภาพกระบวนการ","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก ยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี ใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง ตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง กะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว บันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์ 2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น ที่สุดของกะ ใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2 ครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ กระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["กรกฎาคม","พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14 คนเหลือ 11 คน"],["3 สัปดาห์ก่อน","ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน ค่า ตรวจพบตอนอบ"],["สัปดาห์ที่แล้ว","หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น และทิ้ง 96 เส้น"],["วันศุกร์ที่แล้ว","ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย กับอรุณก่อน"],["วันนี้ 21:30 น.","วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม"]],"tone":null,"col2":26},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ความกว้างหลุด ใน 3 เดือนที่ผ่านมา","กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)"],["ยางที่ได้รับผลกระทบ","กักไว้ 410 เส้น · ทิ้ง 96 เส้น"],["ค่าเสียหายจนถึงตอนนี้ (ของเสีย + ตรวจซ้ำ)","ประมาณ 290,000 บาท"],["ความกว้างหลุดตอนไหน","ใน 40 นาทีแรกหลังเริ่มเดินไลน์"],["คนกะดึกไลน์ 2","11 จาก 14 คน ตั้งแต่กรกฎาคม"],["เป้ากะดึก","1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%"],["การวัดที่ Quality ต้องการ","4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต"]],"tone":null,"col2":45},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา มาก่อนเวลาเพื่อเช็กไลน์","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือวิศวกรคุณภาพกระบวนการ ทำงานกะเช้า เห็นข้อมูล SPC และของเสีย และเป็น คนนำเสนอตัวเลขเรื่องความกว้างหลุดในที่ประชุมวันศุกร์ที่แล้ว คุณไม่มีอำนาจสั่งทีมกะ ดึก การวัดจะเกิดขึ้นก็ต่อเมื่อกะดึกเลือกที่จะทำเอง","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้า พนักงาน กะดึก ไลน์ 2 อยู่ด้วย","tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณอยากให้เขาตกลง","tone":"goal"},{"type":"paragraph","text":"ให้กะดึกวัดความกว้างชิ้นแรก (ใช้เวลา 4 นาที วัด 3 จุด บันทึกในแท็บเล็ตที่ไลน์) ทุกครั้ง ที่เริ่มเดินไลน์ และทุกครั้งที่เปลี่ยนคอมปาวด์ เริ่มวันจันทร์หน้า","tone":"goal"},{"type":"heading","level":2,"text":"สิ่งที่คุณรู้","tone":null},{"type":"bullets","items":["กะเช้า ไม่มีปัญหาความกว้างเลยใน 3 เดือน กะดึก เกิด 2 ครั้งใน 3 สัปดาห์","ค่าของเสียและการตรวจซ้ำจนถึงตอนนี้ ประมาณ 290,000 บาท","ทั้งสองครั้งเกิดภายใน 40 นาทีแรกหลังเริ่มเดินไลน์"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณทำให้เขาได้","tone":null},{"type":"bullets","items":["คุณจะไปอยู่ที่ไลน์ด้วยในการเริ่มเดินไลน์กะดึก 2 ครั้งแรก","แบบฟอร์มในแท็บเล็ตที่กรอกข้อมูลพื้นฐานไว้ให้แล้ว ไม่ต้องใช้กระดาษ","ให้เครดิตกะดึกในที่ประชุมคุณภาพประจำสัปดาห์"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณจะไม่ยอมถอย","tone":"firm"},{"type":"paragraph","text":"การวัดหลังเปลี่ยนคอมปาวด์ เพราะช่วงนั้นแหละที่ความกว้างหลุด","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 25–26) เขียนคำที่คุณจะ พูดจริง ๆ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role A · Quality","tone":null},{"type":"steps","items":["Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้ ฟังและถามต่อไป","หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู ตัวอย่างคำตอบ"],"tone":null,"start":2},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      7","tone":null}]},"B":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":1,"text":"ROLE B · THE PERSON WHO DECIDES","tone":null},{"type":"paragraph","text":"Round 1 · plant version · The first-piece check You play: Arun · Night-shift Supervisor, Extrusion Line 2","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"Extrusion Line 2 makes the tread strips that go onto green tyres before curing. Each strip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow is not seen at extrusion — it is only caught hours later, when the tyre comes out of the curing press. By then the tyre is finished and has to be quarantined, re-inspected or scrapped. Day shift runs a first-piece width check at every start-up: three measurements on the first strips, logged on the line tablet. Night shift does not run it consistently. Since July the night crew on Line 2 has been three operators short — eleven people doing the work of fourteen — and start-up is the busiest half hour of the shift. Twice in the last three weeks, strips made in the first 40 minutes of the night shift drifted out of tolerance. Quality traced both events to night-shift start-ups. The Process Quality Engineer now wants the night shift to run the check — and has no authority over the night crew.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["July","Three night-shift operators leave Line 2 and are not replaced. The crew drops from 14 to 11."],["Three weeks ago","First drift: strips from the first 40 minutes of the night shift run out of width. Caught at curing."],["Last week","Second drift, same pattern, same time of night. In total 410 green tyres quarantined, 96 scrapped."],["Last Friday","The weekly quality review shows a slide — “Night shift: 2 drift events” — in red, in front of Arun's manager. Nobody from Quality spoke to Arun first."],["Today, 21:30","The Process Quality Engineer meets Arun in the Line 2 office, before the night shift starts."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Drift events, last three months","Day shift 0 · Night shift 2 (both in the last three weeks)"],["Tyres affected","410 quarantined · 96 scrapped"],["Cost so far (scrap + re-inspection)","about THB 290,000"],["When the drift happens","in the first 40 minutes after start-up"],["Night crew on Line 2","11 of 14 since July"],["Night-shift target","1,150 strips a shift — running 4% behind"],["The check Quality wants","4 minutes · 3 measurements · logged on the tablet"]],"tone":null,"col2":44},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too — he came in early to check the line.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are Arun, Night-shift Supervisor on Extrusion Line 2. Fifteen years on the shop floor, the last four as supervisor. Your crew respect you because you protect them. You are judged on output — and you have been three people short since July.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"The Process Quality Engineer — and, in a group of three, Somchai · Lead Operator, Night Shift, Line 2.","tone":null},{"type":"heading","level":2,"text":"Your day","tone":null},{"type":"paragraph","text":"Three operators short of fourteen since July. Target 1,150 strips a shift; you run 4% behind. Start-up is your most hectic half hour.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Last week's quality review showed a slide — “Night shift: 2 drift events” — in red, in front of your manager. Nobody from Quality spoke to you first.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Being asked first. Practical help — the gauge. Not being shown in red without warning.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"The width gauge on Line 2 is slow to zero after warm-up: six to seven minutes, not four. Operators skip the check because it holds up output. You asked Maintenance to fix it in August.","tone":"secret"},{"type":"bullets","items":["In August you asked Maintenance to fix the gauge. The request is still open — nobody has come."],"tone":"secret"},{"type":"paragraph","text":"When you tell it Only if Quality asks a real question about what start-up looks like.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“We don't have time at start-up.”","“Day shift has a full crew — of course they can do it.”","“Why did I hear about this on a slide?”","“Another check. Who does the extra work?”"],"tone":null},{"type":"heading","level":2,"text":"Yes — or no","tone":"firm"},{"type":"paragraph","text":"When you say yes Quality asks what start-up looks like BEFORE proposing, acknowledges the slide and offers help with the gauge → Arun agrees to trial the check on Line 2 for two weeks. When you stay at no Quality opens with the scrap number and “must” → Arun stays polite, says he'll “look at it”, commits to nothing.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null}],"th":[{"type":"heading","level":1,"text":"บท B · คนที่ตัดสินใจ","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์ คุณเล่นเป็น: อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก ยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี ใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง ตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง กะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว บันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์ 2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น ที่สุดของกะ ใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2 ครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ กระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["กรกฎาคม","พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14 คนเหลือ 11 คน"],["3 สัปดาห์ก่อน","ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน ค่า ตรวจพบตอนอบ"],["สัปดาห์ที่แล้ว","หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น และทิ้ง 96 เส้น"],["วันศุกร์ที่แล้ว","ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย กับอรุณก่อน"],["วันนี้ 21:30 น.","วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม"]],"tone":null,"col2":26},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ความกว้างหลุด ใน 3 เดือนที่ผ่านมา","กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)"],["ยางที่ได้รับผลกระทบ","กักไว้ 410 เส้น · ทิ้ง 96 เส้น"],["ค่าเสียหายจนถึงตอนนี้ (ของเสีย + ตรวจซ้ำ)","ประมาณ 290,000 บาท"],["ความกว้างหลุดตอนไหน","ใน 40 นาทีแรกหลังเริ่มเดินไลน์"],["คนกะดึกไลน์ 2","11 จาก 14 คน ตั้งแต่กรกฎาคม"],["เป้ากะดึก","1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%"],["การวัดที่ Quality ต้องการ","4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต"]],"tone":null,"col2":46},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา มาก่อนเวลาเพื่อเช็กไลน์","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคืออรุณ หัวหน้ากะดึก ไลน์ Extrusion 2 ทำงานในโรงงานมา 15 ปี เป็นหัวหน้ากะมา 4 ปี ลูกทีมเคารพคุณเพราะคุณปกป้องพวกเขา คุณถูกวัดผลที่ยอดผลิต และขาดคน 3 คน มาตั้งแต่กรกฎาคม","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"วิศวกรคุณภาพกระบวนการ จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้า พนักงาน กะดึก ไลน์ 2 อยู่ด้วย วันของคุณ ขาดคน 3 จาก 14 คนมาตั้งแต่กรกฎาคม เป้า 1,150 เส้นต่อกะ ตอนนี้ช้ากว่าเป้า 4% ช่วง เริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่นที่สุดของคุณ ความรู้สึกของคุณก่อนเข้าห้องประชุม สัปดาห์ที่แล้ว ที่ประชุมคุณภาพขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของคุณ โดยไม่มีใครจาก Quality มาคุยกับคุณก่อนเลย สิ่งที่สำคัญสำหรับคุณ อยากให้ถามกันก่อน อยากได้ความช่วยเหลือที่ใช้ได้จริง (เรื่องเกจ) และไม่อยากถูกขึ้นตัว แดงโดยไม่บอกกันก่อน","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"เกจวัดความกว้างที่ไลน์ 2 ตั้งศูนย์ช้าหลังวอร์มเครื่อง ใช้ 6–7 นาที ไม่ใช่ 4 นาที พนักงาน เลยข้ามการวัด เพราะทำให้ยอดผลิตช้า คุณแจ้งฝ่ายซ่อมบำรุงไปแล้วตั้งแต่สิงหาคม","tone":"secret"},{"type":"bullets","items":["เดือนสิงหาคม คุณแจ้งฝ่ายซ่อมบำรุงให้มาแก้เกจแล้ว เรื่องยังค้างอยู่ ไม่มีใครมา เลย"],"tone":"secret"},{"type":"paragraph","text":"จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามจริง ๆ ว่าช่วงเริ่มเดินไลน์เป็นอย่างไร","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“ตอนเริ่มเดินไลน์ไม่มีเวลาหรอก”"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role B · The Person Who Decides","tone":null},{"type":"bullets","items":["“กะเช้าคนครบ ก็ทำได้สิ”","“ทำไมผมต้องมารู้เรื่องนี้จากสไลด์”","“เช็กเพิ่มอีกแล้ว แล้วใครจะทำงานส่วนที่เพิ่มขึ้น”"],"tone":null},{"type":"heading","level":2,"text":"ตอบตกลง หรือยืนคำว่าไม่","tone":"firm"},{"type":"paragraph","text":"เมื่อไรจะตอบตกลง ถ้า Quality ถามว่าช่วงเริ่มเดินไลน์เป็นอย่างไร ก่อนจะเสนออะไร ยอมรับเรื่องสไลด์ และเสนอช่วยเรื่องเกจ → อรุณยอมลองวัดที่ไลน์ 2 เป็นเวลา 2 สัปดาห์ เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เปิดด้วยตัวเลขของเสียและคำว่า “ต้อง” → อรุณตอบ สุภาพ บอกว่า “จะลองดู” แต่ไม่รับปากอะไรเลย","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      7","tone":null}]},"C":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":1,"text":"ROLE C · A COLLEAGUE IN THE MEETING","tone":null},{"type":"paragraph","text":"Round 1 · plant version · The first-piece check You play: Somchai · Lead Operator, Night Shift, Line 2","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"paragraph","text":"You play this role only in a group of three.","tone":null},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"Extrusion Line 2 makes the tread strips that go onto green tyres before curing. Each strip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow is not seen at extrusion — it is only caught hours later, when the tyre comes out of the curing press. By then the tyre is finished and has to be quarantined, re-inspected or scrapped. Day shift runs a first-piece width check at every start-up: three measurements on the first strips, logged on the line tablet. Night shift does not run it consistently. Since July the night crew on Line 2 has been three operators short — eleven people doing the work of fourteen — and start-up is the busiest half hour of the shift. Twice in the last three weeks, strips made in the first 40 minutes of the night shift drifted out of tolerance. Quality traced both events to night-shift start-ups. The Process Quality Engineer now wants the night shift to run the check — and has no authority over the night crew.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["July","Three night-shift operators leave Line 2 and are not replaced. The crew drops from 14 to 11."],["Three weeks ago","First drift: strips from the first 40 minutes of the night shift run out of width. Caught at curing."],["Last week","Second drift, same pattern, same time of night. In total 410 green tyres quarantined, 96 scrapped."],["Last Friday","The weekly quality review shows a slide — “Night shift: 2 drift events” — in red, in front of Arun's manager. Nobody from Quality spoke to Arun first."],["Today, 21:30","The Process Quality Engineer meets Arun in the Line 2 office, before the night shift starts."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Drift events, last three months","Day shift 0 · Night shift 2 (both in the last three weeks)"],["Tyres affected","410 quarantined · 96 scrapped"],["Cost so far (scrap + re-inspection)","about THB 290,000"],["When the drift happens","in the first 40 minutes after start-up"],["Night crew on Line 2","11 of 14 since July"],["Night-shift target","1,150 strips a shift — running 4% behind"],["The check Quality wants","4 minutes · 3 measurements · logged on the tablet"]],"tone":null,"col2":45},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too — he came in early to check the line.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"Somchai · Lead Operator, Night Shift, Line 2. You run start-up yourself: warm-up, the first strips, getting the line to speed. Eleven people do the work of fourteen. You have worked nights on Line 2 for nine years.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Arun · Night-shift Supervisor, Extrusion Line 2 (the person who decides) and the Process Quality Engineer.","tone":null},{"type":"heading","level":2,"text":"Your part in the meeting","tone":null},{"type":"paragraph","text":"Arun leads. You speak when Quality asks you, or when the talk turns to how the line really runs. If Quality only talks to Arun, stay quiet. If Arun is put on the spot unfairly, back him up.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Quiet and careful in front of Quality. You think the check is fair — but nobody has asked the people who would do it.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Being treated as the expert on the line. Not being blamed. A check that doesn't slow the start.","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"There is an easy fix. If someone starts zeroing the gauge during warm-up, ten minutes before the first strip, it is ready on time and the check costs no output. You have never said it, because no one asked you. When you tell it Only if Quality asks you directly how start-up works, or what would make the check easy.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“The gauge takes too long — you try it at ten at night.”","“We check by eye when it looks wrong.”","“Ask the day shift how long their gauge takes.”"],"tone":null},{"type":"heading","level":2,"text":"When you help","tone":null},{"type":"paragraph","text":"If Quality asks your view and takes up the warm-up idea, say you will run it on Monday — that makes it easy for Arun to say yes.","tone":null},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null}],"th":[{"type":"heading","level":1,"text":"บท C · เพื่อนร่วมงานในห้องประชุม","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์ คุณเล่นเป็น: สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"paragraph","text":"บทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอก ยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มี ใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่ง ตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง กะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้ว บันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์ 2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่น ที่สุดของกะ ใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2 ครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพ กระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["กรกฎาคม","พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14 คนเหลือ 11 คน"],["3 สัปดาห์ก่อน","ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกิน ค่า ตรวจพบตอนอบ"],["สัปดาห์ที่แล้ว","หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น และทิ้ง 96 เส้น"],["วันศุกร์ที่แล้ว","ที่ประชุมคุณภาพประจำสัปดาห์ขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุย กับอรุณก่อน"],["วันนี้ 21:30 น.","วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม"]],"tone":null,"col2":26},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ความกว้างหลุด ใน 3 เดือนที่ผ่านมา","กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)"],["ยางที่ได้รับผลกระทบ","กักไว้ 410 เส้น · ทิ้ง 96 เส้น"],["ค่าเสียหายจนถึงตอนนี้ (ของเสีย + ตรวจซ้ำ)","ประมาณ 290,000 บาท"],["ความกว้างหลุดตอนไหน","ใน 40 นาทีแรกหลังเริ่มเดินไลน์"],["คนกะดึกไลน์ 2","11 จาก 14 คน ตั้งแต่กรกฎาคม"],["เป้ากะดึก","1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%"],["การวัดที่ Quality ต้องการ","4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต"]],"tone":null,"col2":47},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงาน เริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขา มาก่อนเวลาเพื่อเช็กไลน์","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2 คุณเป็นคนเริ่มเดินไลน์เอง: วอร์มเครื่อง ดอกยาง ชุดแรก และเร่งไลน์ให้ได้ความเร็ว คน 11 คนทำงานของ 14 คน คุณทำกะดึกที่ไลน์ 2 มา 9 ปีแล้ว","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 (คนที่ตัดสินใจ) และวิศวกรคุณภาพกระบวนการ จากฝ่าย Quality บทบาทของคุณในห้องประชุม อรุณเป็นคนนำ คุณพูดเมื่อ Quality ถามคุณ หรือเมื่อคุยกันเรื่องการทำงานจริงที่ไลน์ ถ้า Quality คุยแต่กับอรุณ ให้เงียบไว้ ถ้าอรุณถูกต้อนอย่างไม่ยุติธรรม ให้ช่วยเขา","tone":null},{"type":"heading","level":2,"text":"ความรู้สึกของคุณก่อนเข้าห้องประชุม","tone":null},{"type":"paragraph","text":"เงียบและระวังตัวเมื่ออยู่ต่อหน้า Quality คุณคิดว่าการวัดก็สมเหตุสมผล แต่ไม่มีใครถาม คนที่ต้องลงมือทำเลย สิ่งที่สำคัญสำหรับคุณ ได้รับการยอมรับว่าเป็นผู้รู้เรื่องไลน์ ไม่ถูกโทษ และการวัดที่ไม่ทำให้การเริ่มเดินไลน์ช้า ลง","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"มีวิธีแก้ง่าย ๆ ถ้ามีคนเริ่มตั้งศูนย์เกจระหว่างวอร์มเครื่อง ก่อนดอกยางเส้นแรก 10 นาที เกจจะพร้อมทันเวลา และการวัดก็ไม่ทำให้ยอดผลิตหายเลย คุณไม่เคยพูด เพราะไม่มี ใครถาม จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามคุณโดยตรงว่าการเริ่มเดินไลน์ทำอย่างไร หรือ อะไรจะทำให้การวัดง่ายขึ้น","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“เกจมันช้า ลองมาทำตอนสี่ทุ่มดูสิ”"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"bullets","items":["“ถ้าดูแล้วแปลก ๆ เราก็ดูด้วยตาอยู่แล้ว”","“ลองถามกะเช้าสิ ว่าเกจเขาใช้เวลากี่นาที”"],"tone":null},{"type":"heading","level":2,"text":"เมื่อไรจะช่วย","tone":null},{"type":"paragraph","text":"ถ้า Quality ถามความเห็นคุณ และรับไอเดียเรื่องตั้งศูนย์ตอนวอร์มเครื่อง ให้บอกว่าคุณ จะเริ่มทำวันจันทร์ ซึ่งจะทำให้อรุณตอบตกลงได้ง่ายขึ้น","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       7","tone":null}]},"2A":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null},{"type":"heading","level":1,"text":"ROLE A · QUALITY","tone":null},{"type":"paragraph","text":"Round 1 · head-office version · The shipment on hold You play: Customer Quality Engineer","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the order: 1,200 truck tyres of one size, delivered to the customer's depot on Friday morning. The customer is Nisa's biggest account — 18% of her yearly target — and last quarter a late delivery cost a penalty and a hard call with their purchasing director. Last Thursday the plant's final audit sampled 60 tyres from one production week of that size and found marks in the bead area on 7 of them. Quality put the whole week — 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is after the delivery. On Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying her director. The Customer Quality Engineer at head office has been asked to sort it out with her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Two weeks ago","Nisa confirms 1,200 tyres to the customer, delivery Friday morning."],["Last Thursday","Final audit at the plant: bead-area marks on 7 of 60 sampled tyres from one production week. Quality holds all 1,200 tyres of that week."],["Last Friday","Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200 tyres."],["Monday","Nisa emails the plant: “release at Sales' risk”, copying her director."],["Today (Tuesday), 10:00","The Customer Quality Engineer meets Nisa at head office."],["Wednesday 12:00","Last moment for Supply Chain to change Friday's truck."],["Friday 07:00 · 18:00","The truck leaves · the re-inspection result is due."]],"tone":null,"col2":29},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Tyres on hold","1,200 (one production week, one size)"]],"tone":null,"col2":47},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Finding at final audit","bead-area marks on 7 of 60 sampled"],["Re-inspection result","Friday 18:00 — after the planned delivery"],["Same size, other weeks, in the warehouse","450 tyres, not affected"],["This customer's share of Nisa's target","18%"],["Truck booked","one truck, Friday 07:00, for 1,200 tyres"]],"tone":null,"col2":43},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight from a call with the customer. In a group of three, Wanida (Delivery Planner) joins, because the truck has to be decided by Wednesday noon.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are the Customer Quality Engineer at head office. You own the link between plant quality and customers. You did not make the hold — the plant did — but you have to hold the line with Sales and help the customer.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Nisa · Key Account Manager, Fleet Sales — and, in a group of three, Wanida · Delivery Planner, Supply Chain.","tone":null},{"type":"heading","level":2,"text":"What you want them to agree to","tone":"goal"},{"type":"paragraph","text":"Keep the held batch on hold until the re-inspection result, and agree with Nisa — by Wednesday noon — what the customer is told and what can still ship on Friday.","tone":"goal"},{"type":"heading","level":2,"text":"What you know","tone":null},{"type":"bullets","items":["1,200 tyres on hold; re-inspection results Friday 18:00.","7 of 60 sampled tyres with bead-area marks.","450 tyres of the same size from other weeks are in the warehouse, not affected."],"tone":null},{"type":"heading","level":2,"text":"What you can do for them","tone":null},{"type":"bullets","items":["Ask the plant to re-inspect on the weekend shift and finish by Friday noon."],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null},{"type":"bullets","items":["Release the 450 unaffected tyres for Friday.","Join the call with the customer if she wants."],"tone":null},{"type":"heading","level":2,"text":"What you will not give up","tone":"firm"},{"type":"paragraph","text":"No release of the held batch before the results.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet A in your workbook (pages 25–26). Write the actual words you will say.","Quality starts. The conversation runs for about 10 minutes.","The other side will say no at least twice, with real reasons. That is the exercise, not a failure — keep listening and asking.","Afterwards: the other side gives you feedback on Sheet B. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null}],"th":[{"type":"heading","level":1,"text":"บท A · QUALITY","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้ คุณเล่นเป็น: วิศวกรคุณภาพฝั่ งลูกค้า (Customer Quality)","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย ลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า เช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ ไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด ซื้อของลูกค้า วันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์ หนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200 เส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ วันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง” และสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย ให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ เที่ยววันศุกร์จะหลุด","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["2 สัปดาห์ก่อน","นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์"],["วันพฤหัสที่แล้ว","ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น"],["วันศุกร์ที่แล้ว","วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง 1,200 เส้น"],["วันจันทร์","นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง” สำเนาถึงผู้อำนวยการของเธอ"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันนี้ (อังคาร) 10:00 น.","วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่"],["พุธ 12:00 น.","เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้"],["ศุกร์ 07:00 · 18:00 น.","รถออก · ผลตรวจซ้ำออก"]],"tone":null,"col2":26},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ยางที่ถูกกัก","1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)"],["สิ่งที่พบตอนตรวจสุดท้าย","รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม"],["ผลตรวจซ้ำ","วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ"],["ยางขนาดเดียวกัน จากสัปดาห์อื่น ในคลัง","450 เส้น ไม่ได้รับผลกระทบ"],["สัดส่วนของลูกค้ารายนี้ในเป้าของ นิสา","18%"],["รถที่จองไว้","1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น"]],"tone":null,"col2":43},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือวิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ ดูแลเรื่องคุณภาพระหว่างโรงงานกับลูกค้า คุณไม่ได้เป็นคนสั่งกักของ (โรงงานเป็นคนสั่ง) แต่คุณต้องยืนหยัดกับฝ่ายขาย และช่วย ดูแลลูกค้าไปพร้อมกัน","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"นิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต และถ้าเล่นกัน 3 คน จะมี วนิดา · เจ้า หน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน อยู่ด้วย","tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณอยากให้เขาตกลง","tone":"goal"},{"type":"paragraph","text":"ให้ยังกักล็อตนั้นไว้จนกว่าผลตรวจซ้ำจะออก และตกลงกับนิสาภายในเที่ยงวันพุธ ว่า จะแจ้งลูกค้าอย่างไร และวันศุกร์ยังส่งอะไรได้บ้าง","tone":"goal"},{"type":"heading","level":2,"text":"สิ่งที่คุณรู้","tone":null},{"type":"bullets","items":["ยาง 1,200 เส้นถูกกักไว้ ผลตรวจซ้ำออกวันศุกร์ 18:00 น","สุ่ม 60 เส้น พบรอยที่ขอบยาง 7 เส้น","มียางขนาดเดียวกันจากสัปดาห์อื่น 450 เส้นในคลัง ไม่ได้รับผลกระทบ"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณทำให้เขาได้","tone":null},{"type":"bullets","items":["ขอให้โรงงานตรวจซ้ำในกะวันหยุด ให้เสร็จภายในเที่ยงวันศุกร์","ปล่อยยาง 450 เส้นที่ไม่ได้รับผลกระทบให้ส่งวันศุกร์ได้","เข้าร่วมคุยกับลูกค้าด้วย ถ้าเธอต้องการ"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณจะไม่ยอมถอย","tone":"firm"},{"type":"paragraph","text":"ไม่ปล่อยล็อตที่ถูกกักก่อนผลตรวจจะออก","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 25–26) เขียนคำที่คุณจะ พูดจริง ๆ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้ ฟังและถามต่อไป","หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู ตัวอย่างคำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |      6","tone":null}]},"2B":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":1,"text":"ROLE B · THE PERSON WHO DECIDES","tone":null},{"type":"paragraph","text":"Round 1 · head-office version · The shipment on hold You play: Nisa · Key Account Manager, Fleet Sales","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the order: 1,200 truck tyres of one size, delivered to the customer's depot on Friday morning. The customer is Nisa's biggest account — 18% of her yearly target — and last quarter a late delivery cost a penalty and a hard call with their purchasing director. Last Thursday the plant's final audit sampled 60 tyres from one production week of that size and found marks in the bead area on 7 of them. Quality put the whole week — 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is after the delivery. On Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying her director. The Customer Quality Engineer at head office has been asked to sort it out with her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Two weeks ago","Nisa confirms 1,200 tyres to the customer, delivery Friday morning."],["Last Thursday","Final audit at the plant: bead-area marks on 7 of 60 sampled tyres from one production week. Quality holds all 1,200 tyres of that week."],["Last Friday","Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200 tyres."],["Monday","Nisa emails the plant: “release at Sales' risk”, copying her director."],["Today (Tuesday), 10:00","The Customer Quality Engineer meets Nisa at head office."],["Wednesday 12:00","Last moment for Supply Chain to change Friday's truck."],["Friday 07:00 · 18:00","The truck leaves · the re-inspection result is due."]],"tone":null,"col2":29},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Tyres on hold","1,200 (one production week, one size)"]],"tone":null,"col2":49},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Finding at final audit","bead-area marks on 7 of 60 sampled"],["Re-inspection result","Friday 18:00 — after the planned delivery"],["Same size, other weeks, in the warehouse","450 tyres, not affected"],["This customer's share of Nisa's target","18%"],["Truck booked","one truck, Friday 07:00, for 1,200 tyres"]],"tone":null,"col2":48},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight from a call with the customer. In a group of three, Wanida (Delivery Planner) joins, because the truck has to be decided by Wednesday noon.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are Nisa, Key Account Manager in Fleet Sales. Eight years in sales, the last three on fleet accounts. You are measured on on-time-in-full and revenue. You have given your word to this customer and you do not want to look careless.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"The Customer Quality Engineer — and, in a group of three, Wanida · Delivery Planner, Supply Chain.","tone":null},{"type":"heading","level":2,"text":"Your day","tone":null},{"type":"paragraph","text":"Your KPIs are on-time-in-full and revenue for the fleet accounts. This customer is 18% of your target. Last quarter a late delivery cost a penalty and a hard call with their purchasing director.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Quality is blocking a sale “for 7 marks out of 60”. You have already promised Friday. You feel Quality never faces the customer.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Keeping her word to the customer. Not losing the account. Not being made to look careless.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"The customer needs only 400 tyres this week, for 50 new trucks going into service; the other 800 are stock for the next two months. You haven't told anyone, because you promised the full order and don't want to look as if you over-promised.","tone":"secret"},{"type":"bullets","items":["The customer is bringing 50 new trucks into service this week — 50 trucks × 8 tyres ="],"tone":"secret"},{"type":"paragraph","text":"400 tyres. The other 800 are stock for the next two months. When you tell it Only if Quality asks what the customer actually needs this week.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“7 out of 60 — the rest are fine. Release it.”","“Sales will sign for the risk.”","“You don't have to face the customer. I do.”","“Every time we have a big order, Quality finds something.”"],"tone":null},{"type":"heading","level":2,"text":"Yes — or no","tone":"firm"},{"type":"paragraph","text":"When you say yes Quality asks about the customer's real need before arguing about the defect, and offers a way to keep her promise → Nisa reveals the 400, agrees to ship the unaffected stock on Friday, keep the hold, and call the customer together. When you stay at no Quality opens with the defect rate and “we cannot release” → “Then I'll take it to the plant director.”","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null}],"th":[{"type":"heading","level":1,"text":"บท B · คนที่ตัดสินใจ","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้ คุณเล่นเป็น: นิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย ลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า เช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ ไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด ซื้อของลูกค้า วันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์ หนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200 เส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ วันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง” และสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย ให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ เที่ยววันศุกร์จะหลุด","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["2 สัปดาห์ก่อน","นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์"],["วันพฤหัสที่แล้ว","ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น"],["วันศุกร์ที่แล้ว","วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง 1,200 เส้น"],["วันจันทร์","นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง” สำเนาถึงผู้อำนวยการของเธอ"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันนี้ (อังคาร) 10:00 น.","วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่"],["พุธ 12:00 น.","เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้"],["ศุกร์ 07:00 · 18:00 น.","รถออก · ผลตรวจซ้ำออก"]],"tone":null,"col2":27},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ยางที่ถูกกัก","1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)"],["สิ่งที่พบตอนตรวจสุดท้าย","รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม"],["ผลตรวจซ้ำ","วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ"],["ยางขนาดเดียวกัน จากสัปดาห์อื่น ในคลัง","450 เส้น ไม่ได้รับผลกระทบ"],["สัดส่วนของลูกค้ารายนี้ในเป้าของ นิสา","18%"],["รถที่จองไว้","1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น"]],"tone":null,"col2":47},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือนิสา ผู้จัดการดูแลลูกค้ารายใหญ่ ฝ่ายขายลูกค้ากองรถ ทำงานขายมา 8 ปี ดูแล ลูกค้ากองรถมา 3 ปี คุณถูกวัดผลที่การส่งของครบและตรงเวลา และยอดขาย คุณให้ คำมั่นกับลูกค้ารายนี้ไว้แล้ว และไม่อยากดูเป็นคนสะเพร่า","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"วิศวกรคุณภาพฝั่ งลูกค้า (Customer Quality) จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี วนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน อยู่ด้วย วันของคุณ KPI ของคุณคือการส่งของครบและตรงเวลา และยอดขายลูกค้าฟลีต ลูกค้ารายนี้คิดเป็น 18% ของเป้าคุณ ไตรมาสที่แล้วส่งของช้าจนโดนค่าปรับ และต้องคุยหนักกับผู้อำนวย การจัดซื้อของเขา ความรู้สึกของคุณก่อนเข้าห้องประชุม Quality กำลังขวางการขาย “เพราะรอยแค่ 7 จาก 60 เส้น” คุณสัญญาวันศุกร์ไปแล้ว และรู้สึกว่า Quality ไม่เคยต้องไปเผชิญหน้ากับลูกค้า","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"รักษาคำพูดกับลูกค้า ไม่เสียลูกค้ารายนี้ และไม่ถูกมองว่าทำงานสะเพร่า","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"จริง ๆ แล้วสัปดาห์นี้ลูกค้าต้องการแค่ 400 เส้น สำหรับรถใหม่ 50 คันที่จะเริ่มวิ่ง อีก 800 เส้นเป็นสต็อกสำหรับ 2 เดือนข้างหน้า คุณยังไม่ได้บอกใคร เพราะสัญญาไว้เต็มจำนวน และไม่อยากดูเหมือนรับปากเกินตัว","tone":"secret"},{"type":"bullets","items":["สัปดาห์นี้ลูกค้าจะเริ่มใช้รถบรรทุกใหม่ คัน — คัน เส้น    50             50         ×8           = 400 เส้น อีก 800 เส้นคือสต็อกสำหรับ 2 เดือนข้างหน้า"],"tone":"secret"},{"type":"paragraph","text":"จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามว่าสัปดาห์นี้ลูกค้าต้องการอะไรจริง ๆ","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“7 จาก 60 เอง ที่เหลือก็ดี ปล่อยไปเถอะ”","“ฝ่ายขายเซ็นรับความเสี่ยงเอง”","“คุณไม่ต้องไปเจอลูกค้า ฉันต้องเจอ”","“ทุกครั้งที่มีออเดอร์ใหญ่ ต้องเจออะไรสักอย่าง” Quality"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ตอบตกลง หรือยืนคำว่าไม่","tone":"firm"},{"type":"paragraph","text":"เมื่อไรจะตอบตกลง ถ้า Quality ถามถึงความต้องการจริงของลูกค้าก่อนจะเถียงเรื่อง ตำหนิ และเสนอทางที่ช่วยให้เธอรักษาคำพูดได้ → นิสาบอกเรื่อง 400 เส้น ตกลงส่งยางที่ ไม่ได้รับผลกระทบวันศุกร์ ยังกักล็อตไว้ และโทรหาลูกค้าด้วยกัน เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เปิดด้วยอัตราตำหนิและคำว่า “ปล่อยไม่ได้” → “งั้นฉัน จะไปคุยกับผู้อำนวยการโรงงานเอง”","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |     7","tone":null}]},"2C":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":1,"text":"ROLE C · A COLLEAGUE IN THE MEETING","tone":null},{"type":"paragraph","text":"Round 1 · head-office version · The shipment on hold You play: Wanida · Delivery Planner, Supply Chain","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"paragraph","text":"You play this role only in a group of three.","tone":null},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A regional logistics customer is replacing the tyres on its truck fleet. Fleet Sales won the order: 1,200 truck tyres of one size, delivered to the customer's depot on Friday morning. The customer is Nisa's biggest account — 18% of her yearly target — and last quarter a late delivery cost a penalty and a hard call with their purchasing director. Last Thursday the plant's final audit sampled 60 tyres from one production week of that size and found marks in the bead area on 7 of them. Quality put the whole week — 1,200 tyres — on hold for re-inspection. The result is due Friday at 18:00, which is after the delivery. On Monday Nisa emailed the plant asking to release the batch “at Sales' risk”, copying her director. The Customer Quality Engineer at head office has been asked to sort it out with her. Supply Chain needs a decision by Wednesday noon, or the Friday truck is lost.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Two weeks ago","Nisa confirms 1,200 tyres to the customer, delivery Friday morning."],["Last Thursday","Final audit at the plant: bead-area marks on 7 of 60 sampled tyres from one production week. Quality holds all 1,200 tyres of that week."],["Last Friday","Wanida (Supply Chain) books one truck for Friday 07:00 for 1,200 tyres."],["Monday","Nisa emails the plant: “release at Sales' risk”, copying her director."],["Today (Tuesday), 10:00","The Customer Quality Engineer meets Nisa at head office."],["Wednesday 12:00","Last moment for Supply Chain to change Friday's truck."],["Friday 07:00 · 18:00","The truck leaves · the re-inspection result is due."]],"tone":null,"col2":30},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Tyres on hold","1,200 (one production week, one size)"],["Finding at final audit","bead-area marks on 7 of 60 sampled"],["Re-inspection result","Friday 18:00 — after the planned delivery"],["Same size, other weeks, in the warehouse","450 tyres, not affected"],["This customer's share of Nisa's target","18%"],["Truck booked","one truck, Friday 07:00, for 1,200 tyres"]],"tone":null,"col2":51},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"A small meeting room at head office, Tuesday 10:00, 30 minutes. Nisa comes straight from a call with the customer. In a group of three, Wanida (Delivery Planner) joins, because the truck has to be decided by Wednesday noon.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"Wanida · Delivery Planner, Supply Chain. You book the trucks. One truck slot is booked for Friday 07:00 for 1,200 tyres. Every late change lands on your desk, and you are the one blamed when trucks wait.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Nisa · Key Account Manager, Fleet Sales (the person who decides) and the Customer Quality Engineer.","tone":null},{"type":"heading","level":2,"text":"Your part in the meeting","tone":null},{"type":"paragraph","text":"Nisa leads. You come in when trucks, dates or numbers come up. You lean towards whoever gives you a clear decision you can plan.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Stressed and practical. You don't care who wins the argument — you need a decision you can plan.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"A clear decision, early enough to plan. Not re-booking trucks at the last minute.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"You can split the delivery into two drops for the same cost — one truck on Friday, one next week — but only if you know by Wednesday noon. Nobody has asked you what is possible. When you tell it When someone asks what is possible on the delivery side, or gives you a clear deadline.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“I need to know by Wednesday noon, or Friday's truck is lost.”","“Every time Sales and Quality argue, my trucks wait.”","“Just tell me: how many tyres, and when?”"],"tone":null},{"type":"heading","level":2,"text":"When you help","tone":null},{"type":"paragraph","text":"If Quality gives you a clear decision and a date, offer the two drops — that makes Nisa's split delivery easy.","tone":null},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null}],"th":[{"type":"heading","level":1,"text":"บท C · เพื่อนร่วมงานในห้องประชุม","tone":null},{"type":"paragraph","text":"รอบที่ 1 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้ คุณเล่นเป็น: วนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"paragraph","text":"บทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้าบริษัทขนส่งรายใหญ่ระดับภูมิภาคกำลังเปลี่ยนยางรถบรรทุกทั้งกองรถ ฝ่ายขาย ลูกค้ากองรถได้ออร์เดอร์นี้มา: ยางรถบรรทุกขนาดเดียว 1,200 เส้น ส่งถึงคลังของลูกค้า เช้าวันศุกร์ ลูกค้ารายนี้คือลูกค้าใหญ่ที่สุดของนิสา คิดเป็น 18% ของเป้าทั้งปี และ ไตรมาสที่แล้ว การส่งของช้าทำให้โดนค่าปรับ และต้องคุยเรื่องยากกับผู้อำนวยการจัด ซื้อของลูกค้า วันพฤหัสที่แล้ว การตรวจสุดท้ายที่โรงงานสุ่มยางขนาดนี้ 60 เส้นจากการผลิตสัปดาห์ หนึ่ง และพบรอยที่บริเวณขอบยาง (bead) 7 เส้น Quality จึงกักยางทั้งสัปดาห์นั้น 1,200 เส้น เพื่อตรวจซ้ำ ผลตรวจจะออกวันศุกร์ 18:00 น. ซึ่งช้ากว่าเวลาส่งของ วันจันทร์ นิสาอีเมลไปที่โรงงาน ขอให้ปล่อยยางล็อตนี้ “โดยฝ่ายขายรับความเสี่ยงเอง” และสำเนาถึงผู้อำนวยการของเธอ วิศวกรคุณภาพลูกค้าที่สำนักงานใหญ่ได้รับมอบหมาย ให้ไปคุยเรื่องนี้กับเธอ ฝ่ายซัพพลายเชนต้องได้คำตอบภายในเที่ยงวันพุธ ไม่อย่างนั้นรถ เที่ยววันศุกร์จะหลุด","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["2 สัปดาห์ก่อน","นิสายืนยันกับลูกค้าว่าจะส่งยาง 1,200 เส้น เช้าวันศุกร์"],["วันพฤหัสที่แล้ว","ตรวจสุดท้ายที่โรงงาน: พบรอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่มจากการ ผลิตสัปดาห์หนึ่ง Quality กักยางของสัปดาห์นั้นทั้งหมด 1,200 เส้น"],["วันศุกร์ที่แล้ว","วนิดา (ซัพพลายเชน) จองรถ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง 1,200 เส้น"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันจันทร์","นิสาอีเมลไปที่โรงงาน: “ปล่อยของ โดยฝ่ายขายรับความเสี่ยงเอง” สำเนาถึงผู้อำนวยการของเธอ"],["วันนี้ (อังคาร) 10:00 น.","วิศวกรคุณภาพลูกค้านัดคุยกับนิสาที่สำนักงานใหญ่"],["พุธ 12:00 น.","เวลาสุดท้ายที่ซัพพลายเชนจะเปลี่ยนรถเที่ยววันศุกร์ได้"],["ศุกร์ 07:00 · 18:00 น.","รถออก · ผลตรวจซ้ำออก"]],"tone":null,"col2":30},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ยางที่ถูกกัก","1,200 เส้น (การผลิต 1 สัปดาห์ ขนาดเดียว)"],["สิ่งที่พบตอนตรวจสุดท้าย","รอยที่ขอบยาง 7 จาก 60 เส้นที่สุ่ม"],["ผลตรวจซ้ำ","วันศุกร์ 18:00 น. — ช้ากว่าเวลาส่งของ"],["ยางขนาดเดียวกัน จากสัปดาห์อื่น ในคลัง","450 เส้น ไม่ได้รับผลกระทบ"],["สัดส่วนของลูกค้ารายนี้ในเป้าของ นิสา","18%"],["รถที่จองไว้","1 เที่ยว วันศุกร์ 07:00 น. สำหรับ 1,200 เส้น"]],"tone":null,"col2":50},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องประชุมเล็กที่สำนักงานใหญ่ วันอังคาร 10:00 น. 30 นาที นิสาเพิ่งวางสายจากลูกค้า แล้วเดินเข้ามาเลย ถ้าเล่นกัน 3 คน วนิดา (เจ้าหน้าที่วางแผนการขนส่ง) จะเข้าร่วมด้วย เพราะต้องตัดสินเรื่องรถภายในเที่ยงวันพุธ","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"วนิดา · เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน คุณเป็นคนจองรถ ตอนนี้จองรถ ไว้ 1 เที่ยว วันศุกร์ 07:00 น. สำหรับยาง 1,200 เส้น ทุกการเปลี่ยนแปลงนาทีสุดท้ายมาตก ที่คุณ และคุณคือคนที่โดนตำหนิเมื่อรถต้องรอ","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"นิสา · Key Account Manager ฝ่ายขายลูกค้าฟลีต (คนที่ตัดสินใจ) และวิศวกรคุณภาพฝั่ ง ลูกค้า (Customer Quality) จากฝ่าย Quality บทบาทของคุณในห้องประชุม นิสาเป็นคนนำ คุณพูดเมื่อคุยถึงรถ วันที่ หรือจำนวน คุณจะเอนไปทางคนที่ให้คำตอบชัด ๆ ที่เอาไปวางแผนต่อได้ ความรู้สึกของคุณก่อนเข้าห้องประชุม เครียดแต่ทำงานแบบตรงไปตรงมา คุณไม่สนว่าใครจะชนะ ขอแค่ได้คำตอบที่เอาไป วางแผนได้","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"ได้คำตอบที่ชัดเจนและเร็วพอจะวางแผน ไม่ต้องจองรถใหม่ในนาทีสุดท้าย","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"คุณแบ่งส่งเป็น 2 เที่ยวได้ในราคาเท่าเดิม เที่ยวแรกวันศุกร์ เที่ยวที่สองสัปดาห์หน้า แต่ ต้องรู้ภายในเที่ยงวันพุธ ยังไม่มีใครถามคุณเลยว่าทำอะไรได้บ้าง จะบอกเมื่อไร บอกเมื่อมีคนถามว่าฝั่ งขนส่งทำอะไรได้บ้าง หรือให้กำหนดเวลาที่ชัดเจน กับคุณ","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“ฉันต้องรู้ภายในเที่ยงวันพุธ ไม่งั้นรถวันศุกร์หลุด”","“ทุกครั้งที่ฝ่ายขายกับ เถียงกัน รถของฉันต้องรอ” Quality","“บอกมาแค่ว่า กี่เส้น แล้วเมื่อไร”"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 1 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"เมื่อไรจะช่วย","tone":null},{"type":"paragraph","text":"ถ้า Quality ให้คำตอบที่ชัดและวันที่ ให้เสนอการแบ่งส่ง 2 เที่ยว ซึ่งจะทำให้นิสาแบ่งส่งได้ ง่าย","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo |       7","tone":null}]},"3A":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":null},{"type":"heading","level":1,"text":"ROLE A · QUALITY","tone":null},{"type":"paragraph","text":"Round 2 · plant version · Ninety minutes in peak month You play: Quality Engineer, Final Inspection","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A major customer has issued a new visual-inspection standard for sidewall blemishes. It applies from the first of next month, the boundary samples arrived last week, and the customer will audit final inspection in three weeks. The 24 final-inspection operators — six on each of four shifts — need about 90 minutes of training on the new standard, with the boundary samples in their hands. None has been trained yet. The operators belong to Production, not to Quality. Their manager, Carlos, is senior to the Quality Engineer. It is peak month, Production is 3% behind plan, and the plant director asks Carlos about volume every morning. The last Quality training took half a day and, in Carlos's view, taught his people nothing new. The Quality Engineer has asked Carlos for 20 minutes to agree how the operators will be trained before the audit.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Last year","A half-day Quality training for final inspection. Carlos still mentions it."],["Five weeks ago","The customer issues the new sidewall-blemish standard, effective the first of next month."],["Last week","The boundary samples arrive from the customer. Peak month starts; Production falls 3% behind."],["Today (Wednesday),","The Quality Engineer meets Carlos in his office, straight after the"],["08:30","morning production meeting."],["First of next month","The new standard applies."],["In three weeks","The customer audits final inspection."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Operators to train","24 — four shifts of six, all reporting to Production"],["Training needed","about 90 minutes each, with the boundary samples"],["Trained so far","0"],["Audit","in three weeks"],["Production against plan","3% behind, in peak month"]],"tone":null,"col2":43},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production meeting — he has just been asked about volume again. In a group of three, Ploy (Shift Leader, Final Inspection) is there to report on her shift.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are the Quality Engineer for Final Inspection. You own the new standard and the audit file — but not the people who inspect. Carlos is senior to you.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Carlos · Production Manager — and, in a group of three, Ploy · Shift Leader, Final Inspection.","tone":null},{"type":"heading","level":2,"text":"What you want them to agree to","tone":"goal"},{"type":"paragraph","text":"The Production Manager releases the final-inspection operators for training on the new standard before the audit.","tone":"goal"},{"type":"heading","level":2,"text":"What you know","tone":null},{"type":"bullets","items":["Audit in three weeks; the standard applies from the first of next month.","Peak month; Production is 3% behind plan.","24 operators across four shifts; none trained yet."],"tone":null},{"type":"heading","level":2,"text":"What you can do for them","tone":null},{"type":"bullets","items":["Train at shift handover, three people at a time, so the line never stops.","Bring the boundary-sample board to the line."],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":null},{"type":"bullets","items":["A ten-minute refresher card; you tell the customer Production led it."],"tone":null},{"type":"heading","level":2,"text":"What you will not give up","tone":"firm"},{"type":"paragraph","text":"“After the audit.” The audit is the point.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet A in your workbook (pages 29–30). Write the actual words you will say.","Quality starts. The conversation runs for about 10 minutes.","The other side will say no at least twice, with real reasons. That is the exercise, not a failure — keep listening and asking.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: the other side gives you feedback on Sheet B. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":null}],"th":[{"type":"heading","level":1,"text":"บท A · QUALITY","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด คุณเล่นเป็น: วิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่ วันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว และลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4 กะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง ตอนนี้ยังไม่มีใครได้อบรมเลย พนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง สูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้ อำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้ เวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย วิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน วัน audit","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["ปีที่แล้ว","Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง นี้อยู่"],["5 สัปดาห์ก่อน","ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน หน้า"],["สัปดาห์ที่แล้ว","ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต ช้ากว่าแผน 3%"],["วันนี้ (พุธ) 08:30 น.","วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน เช้าจบ"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันที่ 1 เดือนหน้า","มาตรฐานใหม่เริ่มใช้"],["อีก 3 สัปดาห์","ลูกค้ามา audit จุดตรวจสุดท้าย"]],"tone":null,"col2":25},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["พนักงานที่ต้องอบรม","24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต"],["เวลาอบรมที่ต้องใช้","ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง"],["อบรมไปแล้ว","0 คน"],["วัน audit","อีก 3 สัปดาห์"],["ยอดผลิตเทียบแผน","ช้ากว่า 3% ในเดือนที่งานหนักที่สุด"]],"tone":null,"col2":44},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือวิศวกรคุณภาพ ดูแลจุดตรวจขั้นสุดท้าย คุณรับผิดชอบมาตรฐานใหม่และเอกสาร audit แต่ไม่ได้เป็นหัวหน้าของคนที่ตรวจ และคาร์ลอสตำแหน่งสูงกว่าคุณ","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"คาร์ลอส · ผู้จัดการฝ่ายผลิต และถ้าเล่นกัน 3 คน จะมี พลอย · หัวหน้ากะ ฝ่ายตรวจขั้น สุดท้าย อยู่ด้วย","tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณอยากให้เขาตกลง","tone":"goal"},{"type":"paragraph","text":"ให้ผู้จัดการฝ่ายผลิตปล่อยพนักงานตรวจขั้นสุดท้ายมาอบรมมาตรฐานใหม่ก่อนวัน audit","tone":"goal"},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":"goal"},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role A · Quality","tone":"goal"},{"type":"heading","level":2,"text":"สิ่งที่คุณรู้","tone":null},{"type":"bullets","items":["audit ในอีก 3 สัปดาห์ มาตรฐานใช้ตั้งแต่วันที่ 1 เดือนหน้า","เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3%","พนักงาน 24 คนใน 4 กะ ยังไม่มีใครได้อบรม"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณทำให้เขาได้","tone":null},{"type":"bullets","items":["อบรมตอนเปลี่ยนกะ ครั้งละ 3 คน ไลน์ไม่ต้องหยุดเลย","ยกบอร์ดตัวอย่างชิ้นงานก้ำกึ่งไปที่ไลน์","การ์ดทบทวน 10 นาที และบอกลูกค้าว่าฝ่ายผลิตเป็นคนนำเรื่องนี้"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณจะไม่ยอมถอย","tone":"firm"},{"type":"paragraph","text":"“ไว้หลัง audit” ไม่ได้ เพราะ audit คือเหตุผลของเรื่องนี้","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 29–30) เขียนคำที่คุณจะ พูดจริง ๆ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้ ฟังและถามต่อไป","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู ตัวอย่างคำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null}]},"3B":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":1,"text":"ROLE B · THE PERSON WHO DECIDES","tone":null},{"type":"paragraph","text":"Round 2 · plant version · Ninety minutes in peak month You play: Carlos · Production Manager","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A major customer has issued a new visual-inspection standard for sidewall blemishes. It applies from the first of next month, the boundary samples arrived last week, and the customer will audit final inspection in three weeks. The 24 final-inspection operators — six on each of four shifts — need about 90 minutes of training on the new standard, with the boundary samples in their hands. None has been trained yet. The operators belong to Production, not to Quality. Their manager, Carlos, is senior to the Quality Engineer. It is peak month, Production is 3% behind plan, and the plant director asks Carlos about volume every morning. The last Quality training took half a day and, in Carlos's view, taught his people nothing new. The Quality Engineer has asked Carlos for 20 minutes to agree how the operators will be trained before the audit.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Last year","A half-day Quality training for final inspection. Carlos still mentions it."],["Five weeks ago","The customer issues the new sidewall-blemish standard, effective the first of next month."],["Last week","The boundary samples arrive from the customer. Peak month starts; Production falls 3% behind."],["Today (Wednesday),","The Quality Engineer meets Carlos in his office, straight after the"],["08:30","morning production meeting."],["First of next month","The new standard applies."],["In three weeks","The customer audits final inspection."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Operators to train","24 — four shifts of six, all reporting to Production"],["Training needed","about 90 minutes each, with the boundary samples"],["Trained so far","0"],["Audit","in three weeks"],["Production against plan","3% behind, in peak month"]],"tone":null,"col2":44},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production meeting — he has just been asked about volume again. In a group of three, Ploy (Shift Leader, Final Inspection) is there to report on her shift.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are Carlos, Production Manager. Twenty years in production. Friendly, direct, judged on output and OEE. You are worried about the audit too — but you will not be the first to say so.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"The Quality Engineer, Final Inspection — and, in a group of three, Ploy · Shift Leader, Final Inspection.","tone":null},{"type":"heading","level":2,"text":"Your day","tone":null},{"type":"paragraph","text":"Your KPIs are output and OEE. Peak month; 3% behind. The plant director asks you about volume every morning.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Friendly but firm. The last Quality training took half a day and, in your view, taught nothing new.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Output protected. Your line seen as the one that passed. Not losing people for half a day for nothing.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"You are worried about the audit too — a failed audit would hurt you more than lost output. You would accept something that does not stop the line. When you tell it Only once Quality shows they have designed around your line and gives something first.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“It's peak month — not possible.”","“The last Quality training took half a day and taught them nothing new.”","“Can't you just put a poster up?”","“Why is this my problem? It's Quality's standard.”"],"tone":null},{"type":"heading","level":2,"text":"Yes — or no","tone":"firm"},{"type":"paragraph","text":"When you say yes ALWAYS refuse the first ask (all 24 for 90 minutes). Say yes only to a trial-sized ask — for example one shift, at handover, in small groups — where Quality gives something first, and agree a date. When you stay at no If Quality pushes harder or mentions escalation → “Let's talk after the audit.” The meeting ends.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null}],"th":[{"type":"heading","level":1,"text":"บท B · คนที่ตัดสินใจ","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด คุณเล่นเป็น: คาร์ลอส · ผู้จัดการฝ่ายผลิต","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่ วันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว และลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4 กะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง ตอนนี้ยังไม่มีใครได้อบรมเลย พนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง สูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้ อำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้ เวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย วิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน วัน audit","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["ปีที่แล้ว","Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง นี้อยู่"],["5 สัปดาห์ก่อน","ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน หน้า"],["สัปดาห์ที่แล้ว","ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต ช้ากว่าแผน 3%"],["วันนี้ (พุธ) 08:30 น.","วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน เช้าจบ"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันที่ 1 เดือนหน้า","มาตรฐานใหม่เริ่มใช้"],["อีก 3 สัปดาห์","ลูกค้ามา audit จุดตรวจสุดท้าย"]],"tone":null,"col2":25},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["พนักงานที่ต้องอบรม","24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต"],["เวลาอบรมที่ต้องใช้","ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง"],["อบรมไปแล้ว","0 คน"],["วัน audit","อีก 3 สัปดาห์"],["ยอดผลิตเทียบแผน","ช้ากว่า 3% ในเดือนที่งานหนักที่สุด"]],"tone":null,"col2":43},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือคาร์ลอส ผู้จัดการฝ่ายผลิต ทำงานด้านการผลิตมา 20 ปี เป็นกันเองแต่พูดตรง ถูก วัดผลที่ยอดผลิตและ OEE คุณเองก็กังวลเรื่อง audit แต่จะไม่เป็นคนพูดเรื่องนี้ก่อน","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"วิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี พลอย · หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย อยู่ด้วย วันของคุณ KPI ของคุณคือยอดผลิตและ OEE เป็นเดือนที่งานหนักที่สุด ช้ากว่าแผน 3% ผู้อำนวยการ โรงงานถามเรื่องยอดทุกเช้า","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ความรู้สึกของคุณก่อนเข้าห้องประชุม","tone":null},{"type":"paragraph","text":"เป็นมิตรแต่หนักแน่น การอบรมของ Quality ครั้งที่แล้วใช้เวลาครึ่งวัน และในความเห็น คุณ ไม่ได้สอนอะไรใหม่เลย","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"ยอดผลิตไม่หาย ไลน์ของคุณถูกมองว่าเป็นไลน์ที่ผ่าน audit และไม่เสียคนไปครึ่งวันโดย ไม่ได้อะไร","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"จริง ๆ คุณก็กังวลเรื่อง audit ถ้า audit ไม่ผ่าน จะกระทบคุณมากกว่ายอดผลิตที่หายไป คุณยอมรับได้ถ้าไม่ต้องหยุดไลน์ จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality แสดงให้เห็นว่าออกแบบโดยคิดถึงไลน์ของคุณ และ เสนอช่วยอะไรคุณก่อน","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“เดือนนี้งานหนักที่สุด เป็นไปไม่ได้”","“อบรมครั้งที่แล้วใช้ครึ่งวัน ไม่ได้อะไรใหม่เลย”","“ติดโปสเตอร์เอาไม่ได้เหรอ”","“ทำไมเป็นปัญหาของผม มาตรฐานของ นะ” Quality"],"tone":null},{"type":"heading","level":2,"text":"ตอบตกลง หรือยืนคำว่าไม่","tone":"firm"},{"type":"paragraph","text":"เมื่อไรจะตอบตกลง ปฏิเสธคำขอแรกเสมอ (24 คน คนละ 90 นาที) ตอบตกลงเฉพาะ คำขอขนาดทดลอง เช่น 1 กะ ตอนเปลี่ยนกะ ทีละกลุ่มเล็ก ๆ ที่ Quality เสนอช่วยอะไร ก่อน และตกลงวันที่กันได้ เมื่อไรจะยืนคำว่าไม่ ถ้า Quality กดดันหนักขึ้น หรือขู่จะรายงานขึ้นไป → “ไว้คุยหลัง audit” แล้วจบการประชุม","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role B · The Person Who Decides","tone":null},{"type":"steps","items":["ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":3},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 7","tone":null}]},"3C":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":1,"text":"ROLE C · A COLLEAGUE IN THE MEETING","tone":null},{"type":"paragraph","text":"Round 2 · plant version · Ninety minutes in peak month You play: Ploy · Shift Leader, Final Inspection","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"paragraph","text":"You play this role only in a group of three.","tone":null},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A major customer has issued a new visual-inspection standard for sidewall blemishes. It applies from the first of next month, the boundary samples arrived last week, and the customer will audit final inspection in three weeks. The 24 final-inspection operators — six on each of four shifts — need about 90 minutes of training on the new standard, with the boundary samples in their hands. None has been trained yet. The operators belong to Production, not to Quality. Their manager, Carlos, is senior to the Quality Engineer. It is peak month, Production is 3% behind plan, and the plant director asks Carlos about volume every morning. The last Quality training took half a day and, in Carlos's view, taught his people nothing new. The Quality Engineer has asked Carlos for 20 minutes to agree how the operators will be trained before the audit.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Last year","A half-day Quality training for final inspection. Carlos still mentions it."],["Five weeks ago","The customer issues the new sidewall-blemish standard, effective the first of next month."],["Last week","The boundary samples arrive from the customer. Peak month starts; Production falls 3% behind."],["Today (Wednesday),","The Quality Engineer meets Carlos in his office, straight after the"],["08:30","morning production meeting."],["First of next month","The new standard applies."],["In three weeks","The customer audits final inspection."]],"tone":null,"col2":29},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Operators to train","24 — four shifts of six, all reporting to Production"],["Training needed","about 90 minutes each, with the boundary samples"],["Trained so far","0"],["Audit","in three weeks"],["Production against plan","3% behind, in peak month"]],"tone":null,"col2":45},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Carlos's office, Wednesday 08:30, 20 minutes, straight after the morning production meeting — he has just been asked about volume again. In a group of three, Ploy (Shift Leader, Final Inspection) is there to report on her shift.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"Ploy · Shift Leader, Final Inspection. You lead one of the four final-inspection shifts and report to Carlos. Your operators are the ones who will stand in front of the customer's auditor.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Carlos · Production Manager (the person who decides) and the Quality Engineer, Final Inspection.","tone":null},{"type":"heading","level":2,"text":"Your part in the meeting","tone":null},{"type":"paragraph","text":"Carlos leads. Stay quiet unless you are asked. Never take Quality's side openly against Carlos — but you can give facts.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Respectful of Carlos; you won't contradict him in front of others. Privately, you are worried.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Your people not being embarrassed in the audit. Not looking disloyal to Carlos.","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"At the 06:00 handover the two shifts overlap for 20 minutes and two people are always spare. Three operators at a time could train then without touching output. You haven't said it — it isn't your place to plan Carlos's line. When you tell it Only if Quality asks you directly about handover, or Carlos asks your opinion.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“My team will do whatever Khun Carlos decides.”","“Nobody has shown my people the new samples yet.”","“Handover is busy — but not all of it.”"],"tone":null},{"type":"heading","level":2,"text":"When you help","tone":null},{"type":"paragraph","text":"If Quality asks how handover works and gives Production the credit, offer the 06:00 slot — it gives Carlos a way to say yes without losing face.","tone":null},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null}],"th":[{"type":"heading","level":1,"text":"บท C · เพื่อนร่วมงานในห้องประชุม","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด คุณเล่นเป็น: พลอย · หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"paragraph","text":"บทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ลูกค้ารายใหญ่ออกมาตรฐานใหม่สำหรับการตรวจด้วยตาเรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่ วันที่ 1 ของเดือนหน้า ตัวอย่างชิ้นงานก้ำกึ่ง (boundary samples) มาถึงเมื่อสัปดาห์ที่แล้ว และลูกค้าจะมา audit จุดตรวจสุดท้ายในอีก 3 สัปดาห์ พนักงานตรวจสุดท้าย 24 คน (4 กะ กะละ 6 คน) ต้องอบรมมาตรฐานใหม่ประมาณ 90 นาที โดยได้จับตัวอย่างชิ้นงานจริง ตอนนี้ยังไม่มีใครได้อบรมเลย พนักงานกลุ่มนี้สังกัดฝ่ายผลิต ไม่ใช่ Quality หัวหน้าของพวกเขาคือคาร์ลอส ซึ่งตำแหน่ง สูงกว่าวิศวกรคุณภาพ ตอนนี้เป็นเดือนที่งานหนักที่สุด ฝ่ายผลิตช้ากว่าแผน 3% และผู้ อำนวยการโรงงานถามคาร์ลอสเรื่องยอดผลิตทุกเช้า การอบรมของ Quality ครั้งที่แล้วใช้ เวลาครึ่งวัน และในมุมของคาร์ลอส ไม่ได้สอนอะไรใหม่ให้คนของเขาเลย วิศวกรคุณภาพขอเวลาคาร์ลอส 20 นาที เพื่อตกลงกันว่าจะอบรมพนักงานอย่างไรก่อน วัน audit","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["ปีที่แล้ว","Quality จัดอบรมครึ่งวันให้พนักงานตรวจสุดท้าย คาร์ลอสยังพูดถึงเรื่อง นี้อยู่"],["5 สัปดาห์ก่อน","ลูกค้าออกมาตรฐานใหม่เรื่องตำหนิที่แก้มยาง ใช้ตั้งแต่วันที่ 1 ของเดือน หน้า"],["สัปดาห์ที่แล้ว","ตัวอย่างชิ้นงานก้ำกึ่งจากลูกค้ามาถึง เข้าเดือนที่งานหนักที่สุด ฝ่ายผลิต ช้ากว่าแผน 3%"]],"tone":null,"col2":28},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["วันนี้ (พุธ) 08:30 น.","วิศวกรคุณภาพเข้าพบคาร์ลอสที่ห้องทำงาน หลังประชุมฝ่ายผลิตตอน เช้าจบ"],["วันที่ 1 เดือนหน้า","มาตรฐานใหม่เริ่มใช้"],["อีก 3 สัปดาห์","ลูกค้ามา audit จุดตรวจสุดท้าย"]],"tone":null,"col2":25},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["พนักงานที่ต้องอบรม","24 คน — 4 กะ กะละ 6 คน ทุกคนสังกัดฝ่ายผลิต"],["เวลาอบรมที่ต้องใช้","ประมาณ 90 นาทีต่อคน พร้อมตัวอย่างชิ้นงานก้ำกึ่ง"],["อบรมไปแล้ว","0 คน"],["วัน audit","อีก 3 สัปดาห์"],["ยอดผลิตเทียบแผน","ช้ากว่า 3% ในเดือนที่งานหนักที่สุด"]],"tone":null,"col2":44},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของคาร์ลอส วันพุธ 08:30 น. 20 นาที หลังประชุมฝ่ายผลิตตอนเช้า ซึ่งเขา เพิ่งโดนถามเรื่องยอดผลิตอีกรอบ ถ้าเล่นกัน 3 คน พลอย (หัวหน้ากะ ฝ่ายตรวจขั้น สุดท้าย) อยู่ในห้องด้วย เพื่อรายงานเรื่องกะของเธอ","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"พลอย · หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย คุณเป็นหัวหน้า 1 ใน 4 กะของฝ่ายตรวจขั้น สุดท้าย และรายงานตรงต่อคาร์ลอส พนักงานของคุณคือคนที่ต้องยืนต่อหน้าผู้ตรวจของ ลูกค้า","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"คาร์ลอส · ผู้จัดการฝ่ายผลิต (คนที่ตัดสินใจ) และวิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย จากฝ่าย Quality","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"บทบาทของคุณในห้องประชุม","tone":null},{"type":"paragraph","text":"คาร์ลอสเป็นคนนำ เงียบไว้จนกว่าจะถูกถาม อย่าเข้าข้าง Quality ต่อหน้าคาร์ลอส แต่ให้ ข้อเท็จจริงได้ ความรู้สึกของคุณก่อนเข้าห้องประชุม ให้เกียรติคาร์ลอส จะไม่แย้งเขาต่อหน้าคนอื่น แต่ในใจคุณกังวล","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"ไม่ให้คนของคุณต้องอายตอน audit และไม่ดูเหมือนไม่ภักดีต่อคาร์ลอส","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"ตอนเปลี่ยนกะ 06:00 น. สองกะทำงานซ้อนกัน 20 นาที และมีคนว่างอยู่ 2 คนเสมอ อบรมครั้งละ 3 คนในช่วงนั้นได้โดยไม่กระทบยอดผลิต คุณยังไม่ได้พูด เพราะไม่ใช่หน้าที่ คุณที่จะวางแผนไลน์ของคาร์ลอส จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามคุณโดยตรงเรื่องช่วงเปลี่ยนกะ หรือคาร์ลอส ถามความเห็นคุณ","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“ทีมพลอยทำตามที่คุณคาร์ลอสตัดสินใจค่ะ”","“ยังไม่มีใครเอาตัวอย่างใหม่มาให้คนของพลอยดูเลย”","“ช่วงเปลี่ยนกะยุ่งค่ะ แต่ไม่ได้ยุ่งตลอด”"],"tone":null},{"type":"heading","level":2,"text":"เมื่อไรจะช่วย","tone":null},{"type":"paragraph","text":"ถ้า Quality ถามเรื่องช่วงเปลี่ยนกะ และให้เครดิตฝ่ายผลิต ให้เสนอช่วง 06:00 น. ซึ่งเปิด ทางให้คาร์ลอสตอบตกลงได้โดยไม่เสียหน้า","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · plant version · Role C · A Colleague In The Meeting","tone":null},{"type":"steps","items":["ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":3},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 7","tone":null}]},"4A":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null},{"type":"heading","level":1,"text":"ROLE A · QUALITY","tone":null},{"type":"paragraph","text":"Round 2 · head-office version · The launch date You play: Quality Manager, Product Release","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A new passenger-car tyre line launches in four weeks. The national campaign — online, dealers and media — is paid for and booked. Six sizes are planned for launch day. Five have passed every release test. The sixth, the 18-inch size, had a borderline endurance result last week and needs about three more weeks of testing. Nothing ships without release. Kanya, Head of Marketing for passenger-car tyres, is two levels above the Quality Manager. Six weeks ago she told the regional board “six sizes, one date”. The Quality Manager has 15 minutes with her to agree what happens on launch day.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Three months ago","The launch date is set; the campaign and the dealer launch pack are booked."],["Six weeks ago","Kanya tells the regional board: “six sizes, one date”."],["Last week","Release testing: five sizes pass. The 18-inch size has a borderline endurance result — about three more weeks needed."],["Today (Thursday), 16:00","The Quality Manager meets Kanya in her office."],["In four weeks","Launch day."]],"tone":null,"col2":29},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Sizes planned · released","6 planned · 5 released"],["Extra testing for the 18-inch","about 3 weeks (extra shifts could save up to 1)"],["Time to launch","4 weeks"]],"tone":null,"col2":47},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes out next week.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are the Quality Manager for Product Release. You sign the release for every size. You are two levels below Kanya and have never presented to the regional board.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Kanya · Head of Marketing, Passenger Car Tyres — and, in a group of three, Tanin · Dealer Channel Manager.","tone":null},{"type":"heading","level":2,"text":"What you want them to agree to","tone":"goal"},{"type":"paragraph","text":"Launch on the date with the five released sizes; the 18-inch size follows when it passes (about three weeks later). Nothing ships without release.","tone":"goal"},{"type":"heading","level":2,"text":"What you know","tone":null},{"type":"bullets","items":["Five of six sizes released; the 18-inch needs about three more weeks of endurance testing.","A borderline result is a field risk we cannot size yet.","You are two levels below Kanya."],"tone":null},{"type":"heading","level":2,"text":"What you can do for them","tone":null},{"type":"bullets","items":["Run the remaining tests on extra shifts to save up to a week.","A short weekly test update she can share upward.","Help word a “more sizes coming” line for the campaign."],"tone":null},{"type":"heading","level":2,"text":"What you will not give up","tone":"firm"},{"type":"paragraph","text":"No release of the 18-inch size before the tests pass.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet A in your workbook (pages 29–30). Write the actual words you will say.","Quality starts. The conversation runs for about 10 minutes."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null},{"type":"steps","items":["The other side will say no at least twice, with real reasons. That is the exercise, not a failure — keep listening and asking.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: the other side gives you feedback on Sheet B. Then three questions for the room, and the model answer."],"tone":null,"start":3},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null}],"th":[{"type":"heading","level":1,"text":"บท A · QUALITY","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว คุณเล่นเป็น: ผู้จัดการคุณภาพ ฝ่ายอนุมัติปล่อยสินค้า","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ ร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ ทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ สัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง ออกได้โดยไม่ผ่านการปล่อยขาย กันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ 6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว” ผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["3 เดือนก่อน","กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว"],["6 สัปดาห์ก่อน","กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”"],["สัปดาห์ที่แล้ว","ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์"]],"tone":null,"col2":28},{"type":"paragraph","text":"วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน","tone":null},{"type":"heading","level":2,"text":"อีก 4 สัปดาห์              วันเปิดตัว","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ขนาดที่วางแผน · ที่ปล่อยขายได้ แล้ว","วางแผน 6 · ปล่อยแล้ว 5"],["ทดสอบเพิ่มสำหรับ 18 นิ้ว","ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1 สัปดาห์)"],["เวลาจนถึงวันเปิดตัว","4 สัปดาห์"]],"tone":null,"col2":45},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน 3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์ จะส่งออกสัปดาห์หน้า","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือผู้จัดการคุณภาพ ฝ่ายปล่อยผลิตภัณฑ์ คุณเป็นคนเซ็นปล่อยขายทุกขนาด ตำแหน่งต่ำกว่ากันยา 2 ระดับ และไม่เคยนำเสนอต่อคณะกรรมการระดับภูมิภาค","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"กันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง และถ้าเล่นกัน 3 คน จะมี ธนินท์ · ผู้จัดการ ช่องทางดีลเลอร์ อยู่ด้วย","tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณอยากให้เขาตกลง","tone":"goal"},{"type":"paragraph","text":"เปิดตัวตามวันเดิมด้วย 5 ขนาดที่ผ่านแล้ว ขนาด 18 นิ้วตามมาเมื่อผ่านการทดสอบ (ประมาณ 3 สัปดาห์หลังจากนั้น) ไม่มีอะไรส่งออกไปโดยไม่ผ่านการอนุมัติ","tone":"goal"},{"type":"heading","level":2,"text":"สิ่งที่คุณรู้","tone":null},{"type":"bullets","items":["ผ่านแล้ว 5 จาก 6 ขนาด ขนาด 18 นิ้วต้องทดสอบความทนทานต่ออีกประมาณ 3 สัปดาห์"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role A · Quality","tone":null},{"type":"bullets","items":["ผลก้ำกึ่งคือความเสี่ยงตอนใช้งานจริงที่เรายังประเมินไม่ได้","คุณตำแหน่งต่ำกว่ากันยา ขั้น 2"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณทำให้เขาได้","tone":null},{"type":"bullets","items":["เพิ่มกะทดสอบ เพื่อร่นเวลาได้สูงสุด 1 สัปดาห์","สรุปผลทดสอบสั้น ๆ ทุกสัปดาห์ ให้เธอส่งต่อผู้บริหารได้","ช่วยเขียนข้อความ “ขนาดอื่นกำลังตามมา” สำหรับแคมเปญ"],"tone":null},{"type":"heading","level":2,"text":"สิ่งที่คุณจะไม่ยอมถอย","tone":"firm"},{"type":"paragraph","text":"ไม่ปล่อยขนาด 18 นิ้วก่อนผ่านการทดสอบ","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 29–30) เขียนคำที่คุณจะ พูดจริง ๆ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้ ฟังและถามต่อไป","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดู ตัวอย่างคำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null}]},"4B":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":1,"text":"ROLE B · THE PERSON WHO DECIDES","tone":null},{"type":"paragraph","text":"Round 2 · head-office version · The launch date You play: Kanya · Head of Marketing, Passenger Car Tyres","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A new passenger-car tyre line launches in four weeks. The national campaign — online, dealers and media — is paid for and booked. Six sizes are planned for launch day. Five have passed every release test. The sixth, the 18-inch size, had a borderline endurance result last week and needs about three more weeks of testing. Nothing ships without release. Kanya, Head of Marketing for passenger-car tyres, is two levels above the Quality Manager. Six weeks ago she told the regional board “six sizes, one date”. The Quality Manager has 15 minutes with her to agree what happens on launch day.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Three months ago","The launch date is set; the campaign and the dealer launch pack are booked."],["Six weeks ago","Kanya tells the regional board: “six sizes, one date”."],["Last week","Release testing: five sizes pass. The 18-inch size has a borderline endurance result — about three more weeks needed."],["Today (Thursday), 16:00","The Quality Manager meets Kanya in her office."],["In four weeks","Launch day."]],"tone":null,"col2":29},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Sizes planned · released","6 planned · 5 released"],["Extra testing for the 18-inch","about 3 weeks (extra shifts could save up to 1)"],["Time to launch","4 weeks"]],"tone":null,"col2":49},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes out next week.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"You are Kanya, Head of Marketing, Passenger Car Tyres. Senior, sharp and short of time. You are measured on first-quarter launch sales. What you fear most is looking unreliable to the regional board.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"The Quality Manager, Product Release — and, in a group of three, Tanin · Dealer Channel Manager.","tone":null},{"type":"heading","level":2,"text":"Your day","tone":null},{"type":"paragraph","text":"Your KPI is first-quarter launch sales. The campaign — online, dealers, media — is paid for and booked.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Senior, sharp and short of time. Your first answer to any delay is no.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"Your credibility with the regional board. The launch date. No surprises.","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"The campaign's hero visual and the dealer launch pack feature the 16- and 17-inch sizes; the 18-inch is under 10% of the first-month forecast. What you fear is looking unreliable in front of the regional board, not the sales.","tone":"secret"},{"type":"bullets","items":["The 18-inch is under 10% of the first-month forecast.","The campaign's hero visual and the dealer launch pack show the 16- and 17-inch sizes, not the 18-inch."],"tone":"secret"},{"type":"paragraph","text":"When you tell it Only if Quality offers options that protect your standing and asks what the board actually expects.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“The date is fixed. Find a way.”"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"bullets","items":["“Borderline means it passed, doesn't it?”","“I'll take the risk — sign it off.”","“Why am I hearing this four weeks out?”","“Do you want to explain this to the regional board?”"],"tone":null},{"type":"heading","level":2,"text":"Yes — or no","tone":"firm"},{"type":"paragraph","text":"When you say yes ALWAYS refuse the first ask. Then, if Quality offers options (five sizes on the date, 18-inch later, extra shifts, an update she can share upward) and protects her standing → Kanya reveals the forecast and agrees to launch with five sizes, with Quality joining her board update. When you stay at no If Quality argues the risk louder or threatens to escalate → “Then I'll take it to the plant director,” and she ends the meeting.","tone":"firm"},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null}],"th":[{"type":"heading","level":1,"text":"บท B · คนที่ตัดสินใจ","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว คุณเล่นเป็น: กันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ ร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ ทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ สัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง ออกได้โดยไม่ผ่านการปล่อยขาย กันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ 6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว” ผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["3 เดือนก่อน","กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว"],["6 สัปดาห์ก่อน","กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”"],["สัปดาห์ที่แล้ว","ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์"]],"tone":null,"col2":28},{"type":"paragraph","text":"วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน","tone":null},{"type":"heading","level":2,"text":"อีก 4 สัปดาห์              วันเปิดตัว","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ขนาดที่วางแผน · ที่ปล่อยขายได้ แล้ว","วางแผน 6 · ปล่อยแล้ว 5"],["ทดสอบเพิ่มสำหรับ 18 นิ้ว","ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1 สัปดาห์)"],["เวลาจนถึงวันเปิดตัว","4 สัปดาห์"]],"tone":null,"col2":46},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน 3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์ จะส่งออกสัปดาห์หน้า","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"คุณคือกันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูง ฉลาด และมีเวลาน้อย ถูก วัดผลที่ยอดขายไตรมาสแรกหลังเปิดตัว สิ่งที่คุณกลัวที่สุดคือการดูไม่น่าเชื่อถือในสายตา คณะกรรมการระดับภูมิภาค","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"ผู้จัดการคุณภาพ ฝ่ายอนุมัติปล่อยสินค้า จากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี ธนิ นท์ · ผู้จัดการช่องทางดีลเลอร์ อยู่ด้วย วันของคุณ KPI ของคุณคือยอดขายไตรมาสแรกหลังเปิดตัว แคมเปญทั้งออนไลน์ ดีลเลอร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว ความรู้สึกของคุณก่อนเข้าห้องประชุม อาวุโส คิดเร็ว และไม่มีเวลา คำตอบแรกของคุณต่อการเลื่อนอะไรก็ตามคือ “ไม่”","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"ความน่าเชื่อถือของคุณต่อ regional board วันเปิดตัว และไม่มีเรื่องเซอร์ไพรส์","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"ภาพหลักของแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์ใช้ขนาด 16 และ 17 นิ้ว ขนาด 18 นิ้วมีไม่ถึง 10% ของยอดขายที่คาดไว้เดือนแรก สิ่งที่คุณกลัวจริง ๆ คือดูไม่น่าเชื่อถือต่อ หน้า regional board ไม่ใช่ยอดขาย","tone":"secret"},{"type":"bullets","items":["ขนาด นิ้วคิดเป็นไม่ถึง ของยอดขายที่คาดไว้ในเดือนแรก 18 10%","ภาพหลักของแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์ใช้ขนาด และ นิ้ว ไม่ใช่ 16 17 18 นิ้ว"],"tone":"secret"},{"type":"paragraph","text":"จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality เสนอทางเลือกที่รักษาหน้าคุณ และถามว่า board คาดหวังอะไรจริง ๆ","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“วันกำหนดไว้แล้ว หาทางเอา”","“ก้ำกึ่งก็แปลว่าผ่าน ไม่ใช่เหรอ”","“ฉันรับความเสี่ยงเอง เซ็นปล่อยเลย”","“ทำไมมาบอกตอนเหลืออีก 4 สัปดาห์”","“คุณจะไปอธิบาย เองไหมล่ะ” regional board"],"tone":null},{"type":"heading","level":2,"text":"ตอบตกลง หรือยืนคำว่าไม่","tone":"firm"},{"type":"paragraph","text":"เมื่อไรจะตอบตกลง ปฏิเสธคำขอแรกเสมอ จากนั้นถ้า Quality เสนอทางเลือก (5 ขนาด ตามวันเดิม 18 นิ้วตามมาทีหลัง เพิ่มกะทดสอบ สรุปผลให้ส่งต่อได้) และรักษาหน้าเธอ → กันยาบอกตัวเลขยอดขาย และตกลงเปิดตัวด้วย 5 ขนาด โดยให้ Quality เข้าร่วมตอน รายงาน board เมื่อไรจะยืนคำว่าไม่ ถ้า Quality เถียงเรื่องความเสี่ยงหนักขึ้น หรือขู่จะรายงานขึ้นไป → “งั้นฉันจะไปคุยกับผู้อำนวยการโรงงานเอง” แล้วจบการประชุม","tone":"firm"},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role B · The Person Who Decides","tone":null},{"type":"steps","items":["ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":3},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 7","tone":null}]},"4C":{"en":[{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":1,"text":"ROLE C · A COLLEAGUE IN THE MEETING","tone":null},{"type":"paragraph","text":"Round 2 · head-office version · The launch date You play: Tanin · Dealer Channel Manager","tone":null},{"type":"note","text":"For your eyes only. Don't show this brief to anyone until the facilitator reads the secrets aloud.","tone":"warn"},{"type":"paragraph","text":"You play this role only in a group of three.","tone":null},{"type":"heading","level":1,"text":"PART 1 · THE CASE","tone":null},{"type":"note","text":"Everyone in this case reads the same Part 1.","tone":null},{"type":"paragraph","text":"A new passenger-car tyre line launches in four weeks. The national campaign — online, dealers and media — is paid for and booked. Six sizes are planned for launch day. Five have passed every release test. The sixth, the 18-inch size, had a borderline endurance result last week and needs about three more weeks of testing. Nothing ships without release. Kanya, Head of Marketing for passenger-car tyres, is two levels above the Quality Manager. Six weeks ago she told the regional board “six sizes, one date”. The Quality Manager has 15 minutes with her to agree what happens on launch day.","tone":null},{"type":"heading","level":2,"text":"What happened, and when","tone":null},{"type":"table","head":["WHEN","WHAT HAPPENED"],"rows":[["Three months ago","The launch date is set; the campaign and the dealer launch pack are booked."],["Six weeks ago","Kanya tells the regional board: “six sizes, one date”."],["Last week","Release testing: five sizes pass. The 18-inch size has a borderline endurance result — about three more weeks needed."],["Today (Thursday), 16:00","The Quality Manager meets Kanya in her office."],["In four weeks","Launch day."]],"tone":null,"col2":30},{"type":"heading","level":2,"text":"The numbers everyone can see","tone":null},{"type":"table","head":["WHAT","THE NUMBER"],"rows":[["Sizes planned · released","6 planned · 5 released"],["Extra testing for the 18-inch","about 3 weeks (extra shifts could save up to 1)"],["Time to launch","4 weeks"]],"tone":null,"col2":50},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 1","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"The meeting","tone":null},{"type":"paragraph","text":"Kanya's office, Thursday 16:00, 15 minutes between two other meetings. In a group of three, Tanin (Dealer Channel Manager) is there, because the dealer launch pack goes out next week.","tone":null},{"type":"heading","level":1,"text":"PART 2 · YOUR ROLE","tone":null},{"type":"note","text":"Only you have this part.","tone":null},{"type":"heading","level":2,"text":"Who you are","tone":null},{"type":"paragraph","text":"Tanin · Dealer Channel Manager. You manage the dealers who will sell the new tyre. Their pre-orders are in. You report to Kanya on the launch.","tone":null},{"type":"heading","level":2,"text":"Who will be in the room","tone":null},{"type":"paragraph","text":"Kanya · Head of Marketing, Passenger Car Tyres (the person who decides) and the Quality Manager, Product Release.","tone":null},{"type":"heading","level":2,"text":"Your part in the meeting","tone":null},{"type":"paragraph","text":"Kanya leads. Don't contradict her in front of Quality — unless Quality gives you a safe way in, such as a question about the dealers.","tone":null},{"type":"heading","level":2,"text":"How you feel walking into this meeting","tone":null},{"type":"paragraph","text":"Loyal to Kanya in the meeting — but you have been burned before by a product problem after a launch.","tone":null},{"type":"heading","level":2,"text":"What matters to you","tone":null},{"type":"paragraph","text":"The dealers' trust. Never having to explain a recall to them.","tone":null},{"type":"heading","level":2,"text":"ONLY YOU KNOW THIS","tone":"secret"},{"type":"paragraph","text":"Dealer pre-orders for the 18-inch are only 6% of the total. A size arriving three weeks late would hardly be noticed — a recall after launch would cost you every dealer's trust. You would rather have five sizes now. When you tell it Only if Quality asks what the dealers actually ordered, or what a field problem would mean for the dealers.","tone":"secret"},{"type":"heading","level":2,"text":"Things you might say","tone":null},{"type":"bullets","items":["“Dealers expect six sizes on day one.”","“If we slip, dealers will ask questions.”","“What exactly does borderline mean?”"],"tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 2","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"When you help","tone":null},{"type":"paragraph","text":"If Quality asks about the dealers and offers a “more sizes coming” line, share the 6% — it helps Kanya agree.","tone":null},{"type":"heading","level":1,"text":"PART 3 · HOW THE CONVERSATION RUNS","tone":null},{"type":"steps","items":["Get ready alone, on paper: fill Sheet B in your workbook (pages 31–32). Get into the person — their day, their first line, what would open or close them.","Quality starts. The conversation runs for about 10 minutes.","Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.","Halfway, the facilitator calls a short coaching break: Quality steps aside with another Quality person to rethink, then goes back. The other side waits and stays in role.","Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer."],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 3","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null}],"th":[{"type":"heading","level":1,"text":"บท C · เพื่อนร่วมงานในห้องประชุม","tone":null},{"type":"paragraph","text":"รอบที่ 2 · เคสสำนักงานใหญ่ · วันเปิดตัว คุณเล่นเป็น: ธนินท์ · ผู้จัดการช่องทางดีลเลอร์","tone":null},{"type":"note","text":"อ่านคนเดียวเท่านั้น ห้ามให้ใครดูเอกสารนี้ จนกว่าวิทยากรจะเฉลยเรื่องที่ซ่อนอยู่","tone":"warn"},{"type":"paragraph","text":"บทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 1 · เรื่องราว","tone":null},{"type":"note","text":"ทุกคนในเคสนี้อ่านส่วนที่ 1 เหมือนกัน","tone":null},{"type":"paragraph","text":"ยางรถยนต์นั่งรุ่นใหม่จะเปิดตัวในอีก 4 สัปดาห์ แคมเปญทั่วประเทศ ทั้งออนไลน์ ดีลเลอ ร์ และสื่อ จ่ายเงินและจองไว้หมดแล้ว แผนคือเปิดตัว 6 ขนาดพร้อมกัน 5 ขนาดผ่านการ ทดสอบเพื่อปล่อยขายครบทุกข้อแล้ว ขนาดที่ 6 คือ 18 นิ้ว ผลทดสอบความทนทานเมื่อ สัปดาห์ที่แล้วออกมาก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์ และไม่มีสินค้าใดส่ง ออกได้โดยไม่ผ่านการปล่อยขาย กันยา หัวหน้าฝ่ายการตลาดยางรถยนต์นั่ง ตำแหน่งสูงกว่าผู้จัดการคุณภาพ 2 ระดับ เมื่อ 6 สัปดาห์ก่อน เธอบอกคณะกรรมการระดับภูมิภาคไปแล้วว่า “6 ขนาด เปิดตัววันเดียว” ผู้จัดการคุณภาพมีเวลาคุยกับเธอ 15 นาที เพื่อตกลงกันว่าวันเปิดตัวจะเป็นอย่างไร","tone":null},{"type":"heading","level":2,"text":"เกิดอะไรขึ้น และเมื่อไร","tone":null},{"type":"table","head":["เมื่อไร","เกิดอะไรขึ้น"],"rows":[["3 เดือนก่อน","กำหนดวันเปิดตัว จองแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์แล้ว"],["6 สัปดาห์ก่อน","กันยาบอกคณะกรรมการระดับภูมิภาคว่า “6 ขนาด เปิดตัววันเดียว”"],["สัปดาห์ที่แล้ว","ผลทดสอบเพื่อปล่อยขาย: ผ่าน 5 ขนาด ขนาด 18 นิ้วผลความทนทาน ก้ำกึ่ง ต้องทดสอบต่ออีกประมาณ 3 สัปดาห์"]],"tone":null,"col2":28},{"type":"paragraph","text":"วันนี้ (พฤหัส) 16:00 น. ผู้จัดการคุณภาพเข้าพบกันยาที่ห้องทำงาน","tone":null},{"type":"heading","level":2,"text":"อีก 4 สัปดาห์              วันเปิดตัว","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 4","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"ตัวเลขที่ทุกคนรู้","tone":null},{"type":"table","head":["เรื่อง","ตัวเลข"],"rows":[["ขนาดที่วางแผน · ที่ปล่อยขายได้ แล้ว","วางแผน 6 · ปล่อยแล้ว 5"],["ทดสอบเพิ่มสำหรับ 18 นิ้ว","ประมาณ 3 สัปดาห์ (เพิ่มกะทดสอบอาจประหยัดได้ถึง 1 สัปดาห์)"],["เวลาจนถึงวันเปิดตัว","4 สัปดาห์"]],"tone":null,"col2":49},{"type":"heading","level":2,"text":"การประชุม","tone":null},{"type":"paragraph","text":"ห้องทำงานของกันยา วันพฤหัส 16:00 น. 15 นาที คั่นระหว่างประชุมอีก 2 นัด ถ้าเล่นกัน 3 คน ธนินท์ (ผู้จัดการช่องทางดีลเลอร์) อยู่ในห้องด้วย เพราะชุดเปิดตัวสำหรับดีลเลอร์ จะส่งออกสัปดาห์หน้า","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 2 · บทของคุณ","tone":null},{"type":"note","text":"ส่วนนี้มีแค่คุณคนเดียว","tone":null},{"type":"heading","level":2,"text":"คุณคือใคร","tone":null},{"type":"paragraph","text":"ธนินท์ · ผู้จัดการช่องทางดีลเลอร์ คุณดูแลดีลเลอร์ที่จะขายยางรุ่นใหม่ ยอดสั่งจองล่วง หน้าเข้ามาแล้ว และคุณรายงานกันยาเรื่องการเปิดตัว","tone":null},{"type":"heading","level":2,"text":"ใครจะอยู่ในห้อง","tone":null},{"type":"paragraph","text":"กันยา · หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง (คนที่ตัดสินใจ) และผู้จัดการคุณภาพ ฝ่าย อนุมัติปล่อยสินค้า จากฝ่าย Quality บทบาทของคุณในห้องประชุม กันยาเป็นคนนำ อย่าแย้งเธอต่อหน้า Quality เว้นแต่ Quality เปิดทางให้คุณพูดได้อย่าง ปลอดภัย เช่น ถามเรื่องดีลเลอร์ ความรู้สึกของคุณก่อนเข้าห้องประชุม ภักดีต่อกันยาในห้องประชุม แต่คุณเคยเจ็บมาแล้วจากปัญหาสินค้าหลังเปิดตัว","tone":null},{"type":"heading","level":2,"text":"สิ่งที่สำคัญสำหรับคุณ","tone":null},{"type":"paragraph","text":"ความเชื่อใจของดีลเลอร์ และไม่ต้องไปอธิบายเรื่องเรียกคืนสินค้ากับพวกเขา","tone":null},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 5","tone":null},{"type":"meta","text":"Effective Communication for Quality Team · Round 2 · head-office version · Role C · A Colleague In The Meeting","tone":null},{"type":"heading","level":2,"text":"มีแค่คุณที่รู้เรื่องนี้","tone":"secret"},{"type":"paragraph","text":"ยอดสั่งจองล่วงหน้าของขนาด 18 นิ้วจากดีลเลอร์มีแค่ 6% ของทั้งหมด ถ้าขนาดนี้มาช้า 3 สัปดาห์แทบไม่มีใครสังเกต แต่ถ้าต้องเรียกคืนหลังเปิดตัว คุณจะเสียความเชื่อใจจากดีล เลอร์ทุกราย คุณอยากได้ 5 ขนาดตอนนี้มากกว่า จะบอกเมื่อไร บอกก็ต่อเมื่อ Quality ถามว่าดีลเลอร์สั่งอะไรจริง ๆ หรือถ้าเกิดปัญหาตอน ใช้งานจริงจะกระทบดีลเลอร์อย่างไร","tone":"secret"},{"type":"heading","level":2,"text":"ประโยคที่คุณอาจพูด","tone":null},{"type":"bullets","items":["“ดีลเลอร์รอ 6 ขนาดตั้งแต่วันแรก”","“ถ้าเลื่อน ดีลเลอร์จะถามแน่”","“ก้ำกึ่งนี่แปลว่าอะไรกันแน่”"],"tone":null},{"type":"heading","level":2,"text":"เมื่อไรจะช่วย","tone":null},{"type":"paragraph","text":"ถ้า Quality ถามเรื่องดีลเลอร์ และเสนอข้อความ “ขนาดอื่นกำลังตามมา” ให้บอกตัวเลข 6% ซึ่งจะช่วยให้กันยาตอบตกลง","tone":null},{"type":"heading","level":2,"text":"ส่วนที่ 3 · การสนทนาจะเป็นอย่างไร","tone":null},{"type":"steps","items":["เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 31–32) เข้าไปเป็นคนคน นั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ","Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที","ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไม ต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจ ทำให้รอบนี้เสียเปล่า","ระหว่างทาง วิทยากรจะเรียกพักโค้ชสั้น ๆ: Quality ออกไปคุยกับ Quality อีกคนเพื่อคิด ใหม่ แล้วกลับมาคุยต่อ อีกฝ่ายรออยู่และยังอยู่ในบทเดิม","หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่าง คำตอบ"],"tone":null,"start":1},{"type":"meta","text":"Designed by Thepparith (Teejay) Senamngern · MindDojo | 6","tone":null}]}};

const ROUNDS = [
  {
    id: 1,
    available: true,
    title: b(
      "รอบที่ 1 · เคสโรงงาน · การวัดชิ้นแรกตอนเริ่มเดินไลน์",
      "Round 1 · plant version · The first-piece check"
    ),
    subtitle: b(
      "ไลน์ Extrusion 2 · กะดึกขาดคน 3 คน · ความกว้างหลุด 2 ครั้งใน 3 สัปดาห์",
      "Extrusion Line 2 · 3 operators short · 2 drift events in 3 weeks"
    ),
    shared: {
      intro: b(
        [
          "ไลน์ Extrusion 2 ผลิตดอกยาง (tread strip) ที่นำไปประกอบกับยางดิบก่อนเข้าอบ ดอกยางทุกเส้นต้องมีความกว้างอยู่ในค่าที่กำหนด ถ้าดอกยางกว้างหรือแคบเกินไป จะไม่มีใครเห็นตอนผลิต แต่จะตรวจพบอีกหลายชั่วโมงต่อมา ตอนยางออกจากเครื่องอบ ซึ่งตอนนั้นยางเสร็จแล้ว ต้องกักไว้ ตรวจซ้ำ หรือทิ้ง",
          "กะเช้าวัดความกว้างชิ้นแรกทุกครั้งที่เริ่มเดินไลน์ คือวัด 3 จุดจากดอกยางชุดแรก แล้วบันทึกในแท็บเล็ตที่ไลน์ แต่กะดึกทำบ้างไม่ทำบ้าง ตั้งแต่เดือนกรกฎาคม กะดึกของไลน์ 2 ขาดคน 3 คน คือคน 11 คนทำงานของ 14 คน และช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่นที่สุดของกะ",
          "ใน 3 สัปดาห์ที่ผ่านมา ดอกยางที่ผลิตใน 40 นาทีแรกของกะดึกมีความกว้างหลุดค่า 2 ครั้ง Quality สืบย้อนได้ว่าทั้งสองครั้งเกิดตอนเริ่มเดินไลน์กะดึก ตอนนี้วิศวกรคุณภาพกระบวนการอยากให้กะดึกวัดชิ้นแรก แต่ไม่มีอำนาจสั่งทีมกะดึกเลย",
        ],
        [
          "Extrusion Line 2 makes the tread strips that go onto green tyres before curing. Each strip must stay inside a tight width tolerance. A strip that drifts too wide or too narrow is not seen at extrusion — it is only caught hours later, when the tyre comes out of the curing press. By then the tyre is finished and has to be quarantined, re-inspected or scrapped.",
          "Day shift runs a first-piece width check at every start-up: three measurements on the first strips, logged on the line tablet. Night shift does not run it consistently. Since July the night crew on Line 2 has been three operators short — eleven people doing the work of fourteen — and start-up is the busiest half hour of the shift.",
          "Twice in the last three weeks, strips made in the first 40 minutes of the night shift drifted out of tolerance. Quality traced both events to night-shift start-ups. The Process Quality Engineer now wants the night shift to run the check — and has no authority over the night crew.",
        ]
      ),
      timeline: b(
        [
          ["กรกฎาคม", "พนักงานกะดึก 3 คนลาออกจากไลน์ 2 และยังไม่มีคนมาแทน จาก 14 คนเหลือ 11 คน"],
          ["3 สัปดาห์ก่อน", "ความกว้างหลุดครั้งแรก: ดอกยางจาก 40 นาทีแรกของกะดึกกว้างเกินค่า ตรวจพบตอนอบ"],
          ["สัปดาห์ที่แล้ว", "หลุดครั้งที่สอง แบบเดิม ช่วงเวลาเดิม รวมแล้วต้องกักยางดิบ 410 เส้น และทิ้ง 96 เส้น"],
          ["วันศุกร์ที่แล้ว", "ที่ประชุมคุณภาพขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของอรุณ โดยไม่มีใครจาก Quality คุยกับอรุณก่อน"],
          ["วันนี้ 21:30 น.", "วิศวกรคุณภาพกระบวนการนัดคุยกับอรุณที่ห้องไลน์ 2 ก่อนกะดึกเริ่ม"],
        ],
        [
          ["July", "Three night-shift operators leave Line 2 and are not replaced. The crew drops from 14 to 11."],
          ["Three weeks ago", "First drift: strips from the first 40 minutes of the night shift run out of width. Caught at curing."],
          ["Last week", "Second drift, same pattern, same time of night. In total 410 green tyres quarantined, 96 scrapped."],
          ["Last Friday", "The weekly quality review shows a slide — “Night shift: 2 drift events” — in red, in front of Arun's manager. Nobody from Quality spoke to Arun first."],
          ["Today, 21:30", "The Process Quality Engineer meets Arun in the Line 2 office, before the night shift starts."],
        ]
      ),
      numbers: b(
        [
          ["ความกว้างหลุด ใน 3 เดือนที่ผ่านมา", "กะเช้า 0 ครั้ง · กะดึก 2 ครั้ง (ทั้งคู่ใน 3 สัปดาห์ล่าสุด)"],
          ["ยางที่ได้รับผลกระทบ", "กักไว้ 410 เส้น · ทิ้ง 96 เส้น"],
          ["ค่าเสียหายจนถึงตอนนี้ (ของเสีย + ตรวจซ้ำ)", "ประมาณ 290,000 บาท"],
          ["ความกว้างหลุดตอนไหน", "ใน 40 นาทีแรกหลังเริ่มเดินไลน์"],
          ["คนกะดึกไลน์ 2", "11 จาก 14 คน ตั้งแต่กรกฎาคม"],
          ["เป้ากะดึก", "1,150 เส้นต่อกะ — ตอนนี้ช้ากว่าเป้า 4%"],
          ["การวัดที่ Quality ต้องการ", "4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต"],
        ],
        [
          ["Drift events, last three months", "Day shift 0 · Night shift 2 (both in the last three weeks)"],
          ["Tyres affected", "410 quarantined · 96 scrapped"],
          ["Cost so far (scrap + re-inspection)", "about THB 290,000"],
          ["When the drift happens", "in the first 40 minutes after start-up"],
          ["Night crew on Line 2", "11 of 14 since July"],
          ["Night-shift target", "1,150 strips a shift — running 4% behind"],
          ["The check Quality wants", "4 minutes · 3 measurements · logged on the tablet"],
        ]
      ),
      meeting: b(
        [
          "ห้องไลน์ 2 เวลา 21:30 น. คุยได้ประมาณ 15 นาที เพราะกะดึกเริ่ม 22:00 น. อรุณมีใบงานเริ่มเดินไลน์อยู่ตรงหน้า ถ้าเล่นกัน 3 คน สมชาย (หัวหน้าพนักงาน) จะอยู่ด้วย เพราะเขามาก่อนเวลาเพื่อเช็กไลน์",
        ],
        [
          "Line 2 office, 21:30, about 15 minutes — the night shift starts at 22:00. Arun has his start-up sheet in front of him. In a group of three, Somchai (Lead Operator) is there too — he came in early to check the line.",
        ]
      ),
    },
    roles: [
      {
        id: "A",
        pdfText: PDF_TEXT.A,
        blocks: DOC_BLOCKS.A,
        tone: "blue",
        code: b("บท A · QUALITY", "ROLE A · QUALITY"),
        name: b("Quality", "Quality"),
        play: b("วิศวกรคุณภาพกระบวนการ", "Process Quality Engineer"),
        teaser: b("คนเปิดบทสนทนา · ต้องการให้กะดึกวัดชิ้นแรก", "Opens the conversation · wants the night check"),
        warn: b("อ่านคนเดียวเท่านั้น ห้ามให้ใครดูจนกว่าวิทยากรจะเฉลย", "For your eyes only. Don't show until the facilitator reads the secrets."),
        goal: b(
          "ให้กะดึกวัดความกว้างชิ้นแรก (4 นาที · วัด 3 จุด · บันทึกในแท็บเล็ต) ทุกครั้งที่เริ่มเดินไลน์ และทุกครั้งที่เปลี่ยนคอมปาวด์ เริ่มวันจันทร์หน้า",
          "Night shift runs a four-minute first-piece width check — three measurements, logged on the line tablet — at every start-up and after every compound change, from next Monday."
        ),
        sections: [
          {
            title: b("ใครคือคุณ", "Who you are"),
            text: b(
              ["คุณคือวิศวกรคุณภาพกระบวนการ ทำงานกะเช้า เห็นข้อมูล SPC และของเสีย และเป็นคนนำเสนอตัวเลขเรื่องความกว้างหลุดในที่ประชุมวันศุกร์ที่แล้ว คุณไม่มีอำนาจสั่งทีมกะดึก การวัดจะเกิดขึ้นก็ต่อเมื่อกะดึกเลือกที่จะทำเอง"],
              ["You are the Process Quality Engineer. You work days, you see the SPC and scrap data, and you presented the drift numbers at last Friday's quality review. You have no authority over the night crew — the check only happens if the night shift chooses to run it."]
            ),
          },
          {
            title: b("ใครจะอยู่ในห้อง", "Who will be in the room"),
            text: b(
              ["อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2 อยู่ด้วย"],
              ["Arun · Night-shift Supervisor, Extrusion Line 2 — and, in a group of three, Somchai · Lead Operator, Night Shift, Line 2."]
            ),
          },
          {
            title: b("สิ่งที่คุณรู้", "What you know"),
            bullets: b(
              ["กะเช้า ไม่มีปัญหาความกว้างเลยใน 3 เดือน กะดึก เกิด 2 ครั้งใน 3 สัปดาห์", "ค่าของเสียและการตรวจซ้ำจนถึงตอนนี้ ประมาณ 290,000 บาท", "ทั้งสองครั้งเกิดภายใน 40 นาทีแรกหลังเริ่มเดินไลน์"],
              ["Day shift: zero drift events in three months. Night shift: two in three weeks.", "Scrap and re-inspection so far: about THB 290,000.", "Both drifts happened in the first 40 minutes after start-up."]
            ),
          },
          {
            title: b("สิ่งที่คุณทำให้เขาได้", "What you can do for them"),
            bullets: b(
              ["คุณจะไปอยู่ที่ไลน์ด้วยในการเริ่มเดินไลน์กะดึก 2 ครั้งแรก", "แบบฟอร์มในแท็บเล็ตที่กรอกข้อมูลพื้นฐานไว้ให้แล้ว ไม่ต้องใช้กระดาษ", "ให้เครดิตกะดึกในที่ประชุมคุณภาพประจำสัปดาห์"],
              ["You will be on the line for the first two night start-ups.", "A pre-filled tablet form — no paper.", "Credit to the night shift in the weekly quality review."]
            ),
          },
          {
            title: b("สิ่งที่คุณจะไม่ยอมถอย", "What you will not give up"),
            text: b(
              ["การวัดหลังเปลี่ยนคอมปาวด์ เพราะช่วงนั้นแหละที่ความกว้างหลุด"],
              ["The check after a compound change. That is when the drift happens."]
            ),
            tone: "firm",
          },
        ],
        flow: b(
          [
            "เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น A ในสมุดงาน (หน้า 25–26) เขียนคำที่คุณจะพูดจริง ๆ",
            "Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที",
            "อีกฝ่ายจะปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง นั่นคือแบบฝึก ไม่ใช่ความล้มเหลว ให้ฟังและถามต่อไป",
            "หลังจบ: อีกฝ่ายให้ฟีดแบ็กคุณในแผ่น B จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่างคำตอบ",
          ],
          [
            "Get ready alone, on paper: fill Sheet A in your workbook (pages 25–26). Write the actual words you will say.",
            "Quality starts. The conversation runs for about 10 minutes.",
            "The other side will say no at least twice, with real reasons. That is the exercise, not a failure — keep listening and asking.",
            "Afterwards: the other side gives you feedback on Sheet B. Then three questions for the room, and the model answer.",
          ]
        ),
        secret: null,
      },
      {
        id: "B",
        pdfText: PDF_TEXT.B,
        blocks: DOC_BLOCKS.B,
        tone: "amber",
        code: b("บท B · คนที่ตัดสินใจ", "ROLE B · THE PERSON WHO DECIDES"),
        name: b("Arun", "Arun"),
        play: b("หัวหน้ากะดึก ไลน์ Extrusion 2", "Night-shift Supervisor, Extrusion Line 2"),
        teaser: b("คนตัดสินใจ · ถูกขึ้นสไลด์ตัวแดงโดยไม่ถูกถามก่อน", "The decider · shown in red without being asked first"),
        warn: b("อ่านคนเดียวเท่านั้น ห้ามให้ใครดูจนกว่าวิทยากรจะเฉลย", "For your eyes only. Don't show until the facilitator reads the secrets."),
        goal: b(
          "ตอบตกลงลองวัดที่ไลน์ 2 เป็นเวลา 2 สัปดาห์ ก็ต่อเมื่อ Quality ถามว่าช่วงเริ่มเดินไลน์เป็นอย่างไรก่อนเสนอ, ยอมรับเรื่องสไลด์ และเสนอช่วยเรื่องเกจ",
          "Agree to trial the check on Line 2 for two weeks — only if Quality asks what start-up looks like BEFORE proposing, acknowledges the slide, and offers help with the gauge."
        ),
        sections: [
          {
            title: b("ใครคือคุณ", "Who you are"),
            text: b(
              ["คุณคืออรุณ หัวหน้ากะดึก ไลน์ Extrusion 2 ทำงานในโรงงานมา 15 ปี เป็นหัวหน้ากะมา 4 ปี ลูกทีมเคารพคุณเพราะคุณปกป้องพวกเขา คุณถูกวัดผลที่ยอดผลิต และขาดคน 3 คนมาตั้งแต่กรกฎาคม"],
              ["You are Arun, Night-shift Supervisor on Extrusion Line 2. Fifteen years on the shop floor, the last four as supervisor. Your crew respect you because you protect them. You are judged on output — and you have been three people short since July."]
            ),
          },
          {
            title: b("ใครจะอยู่ในห้อง", "Who will be in the room"),
            text: b(
              ["วิศวกรคุณภาพกระบวนการจากฝ่าย Quality และถ้าเล่นกัน 3 คน จะมี สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2 อยู่ด้วย"],
              ["The Process Quality Engineer — and, in a group of three, Somchai · Lead Operator, Night Shift, Line 2."]
            ),
          },
          {
            title: b("วันของคุณ", "Your day"),
            text: b(
              ["ขาดคน 3 จาก 14 คนมาตั้งแต่กรกฎาคม เป้า 1,150 เส้นต่อกะ ตอนนี้ช้ากว่าเป้า 4% ช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่นที่สุดของคุณ"],
              ["Three operators short of fourteen since July. Target 1,150 strips a shift; you run 4% behind. Start-up is your most hectic half hour."]
            ),
          },
          {
            title: b("ความรู้สึกก่อนเข้าห้องประชุม", "How you feel walking into this meeting"),
            text: b(
              ["สัปดาห์ที่แล้ว ที่ประชุมคุณภาพขึ้นสไลด์ “กะดึก: ความกว้างหลุด 2 ครั้ง” เป็นตัวแดง ต่อหน้าหัวหน้าของคุณ โดยไม่มีใครจาก Quality มาคุยกับคุณก่อนเลย"],
              ["Last week's quality review showed a slide — “Night shift: 2 drift events” — in red, in front of your manager. Nobody from Quality spoke to you first."]
            ),
          },
          {
            title: b("สิ่งที่สำคัญสำหรับคุณ", "What matters to you"),
            bullets: b(
              ["อยากให้ถามกันก่อน", "อยากได้ความช่วยเหลือที่ใช้ได้จริง (เรื่องเกจ)", "ไม่อยากถูกขึ้นตัวแดงโดยไม่บอกกันก่อน"],
              ["Being asked first.", "Practical help — the gauge.", "Not being shown in red without warning."]
            ),
          },
          {
            title: b("ประโยคที่คุณอาจพูด", "Things you might say"),
            bullets: b(
              ["“ตอนเริ่มเดินไลน์ไม่มีเวลาหรอก”", "“กะเช้าคนครบ ก็ทำได้สิ”", "“ทำไมผมต้องมารู้เรื่องนี้จากสไลด์”", "“เช็กเพิ่มอีกแล้ว แล้วใครจะทำงานส่วนที่เพิ่มขึ้น”"],
              ["“We don't have time at start-up.”", "“Day shift has a full crew — of course they can do it.”", "“Why did I hear about this on a slide?”", "“Another check. Who does the extra work?”"]
            ),
          },
          {
            title: b("ตอบตกลง หรือยืนคำว่าไม่", "Yes — or no"),
            bullets: b(
              ["ตอบตกลง: ถ้า Quality ถามว่าช่วงเริ่มเดินไลน์เป็นอย่างไร ก่อนจะเสนออะไร / ยอมรับเรื่องสไลด์ / เสนอช่วยเรื่องเกจ → ยอมลองวัด 2 สัปดาห์", "ยืนคำว่าไม่: ถ้า Quality เปิดด้วยตัวเลขของเสียและคำว่า “ต้อง” → ตอบสุภาพว่า “จะลองดู” แต่ไม่รับปากอะไรเลย"],
              ["Say yes: Quality asks what start-up looks like BEFORE proposing, acknowledges the slide and offers help with the gauge → Arun agrees to trial the check on Line 2 for two weeks.", "Stay at no: Quality opens with the scrap number and “must” → Arun stays polite, says he'll “look at it”, commits to nothing."]
            ),
            tone: "firm",
          },
        ],
        flow: b(
          [
            "เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคนนั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ",
            "Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที",
            "ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไมต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจทำให้รอบนี้เสียเปล่า",
            "หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่างคำตอบ",
          ],
          [
            "Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.",
            "Quality starts. The conversation runs for about 10 minutes.",
            "Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.",
            "Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer.",
          ]
        ),
        secret: {
          title: b("มีแค่คุณที่รู้เรื่องนี้", "ONLY YOU KNOW THIS"),
          text: b(
            [
              "เกจวัดความกว้างที่ไลน์ 2 ตั้งศูนย์ช้าหลังวอร์มเครื่อง ใช้ 6–7 นาที ไม่ใช่ 4 นาที พนักงานเลยข้ามการวัด เพราะทำให้ยอดผลิตช้า คุณแจ้งฝ่ายซ่อมบำรุงไปแล้วตั้งแต่สิงหาคม",
              "เดือนสิงหาคมคุณแจ้งฝ่ายซ่อมบำรุงให้มาแก้เกจแล้ว เรื่องยังค้างอยู่ ไม่มีใครมาเลย",
            ],
            [
              "The width gauge on Line 2 is slow to zero after warm-up: six to seven minutes, not four. Operators skip the check because it holds up output. You asked Maintenance to fix it in August.",
              "In August you asked Maintenance to fix the gauge. The request is still open — nobody has come.",
            ]
          ),
          when: b(
            "จะบอกเมื่อไร: บอกก็ต่อเมื่อ Quality ถามจริง ๆ ว่าช่วงเริ่มเดินไลน์เป็นอย่างไร",
            "When you tell it: Only if Quality asks a real question about what start-up looks like."
          ),
        },
      },
      {
        id: "C",
        pdfText: PDF_TEXT.C,
        blocks: DOC_BLOCKS.C,
        tone: "green",
        code: b("บท C · เพื่อนร่วมงานในห้องประชุม", "ROLE C · A COLLEAGUE IN THE MEETING"),
        name: b("Somchai", "Somchai"),
        play: b("หัวหน้าพนักงาน กะดึก ไลน์ 2", "Lead Operator, Night Shift, Line 2"),
        teaser: b("ใช้เฉพาะเล่นกัน 3 คน · คนที่รู้วิธีแก้เกจจริง", "Only in a group of three · knows the easy fix"),
        warn: b("อ่านคนเดียวเท่านั้น ห้ามให้ใครดูจนกว่าวิทยากรจะเฉลย · บทนี้ใช้เฉพาะเมื่อเล่นกัน 3 คน", "For your eyes only. Don't show until the facilitator reads the secrets. Play this role only in a group of three."),
        goal: b(
          "พูดเมื่อ Quality ถามหรือเมื่อคุยเรื่องการทำงานจริงที่ไลน์ ถ้า Quality รับไอเดียตั้งศูนย์ตอนวอร์มเครื่อง ให้บอกว่าจะเริ่มทำวันจันทร์ เพื่อให้อรุณตอบตกลงได้ง่ายขึ้น",
          "Speak when Quality asks or when the talk turns to how the line really runs. If Quality takes up the warm-up idea, say you will run it on Monday — that makes it easy for Arun to say yes."
        ),
        sections: [
          {
            title: b("ใครคือคุณ", "Who you are"),
            text: b(
              ["สมชาย · หัวหน้าพนักงาน กะดึก ไลน์ 2 คุณเป็นคนเริ่มเดินไลน์เอง: วอร์มเครื่อง ดอกยางชุดแรก และเร่งไลน์ให้ได้ความเร็ว คน 11 คนทำงานของ 14 คน คุณทำกะดึกที่ไลน์ 2 มา 9 ปีแล้ว"],
              ["Somchai · Lead Operator, Night Shift, Line 2. You run start-up yourself: warm-up, the first strips, getting the line to speed. Eleven people do the work of fourteen. You have worked nights on Line 2 for nine years."]
            ),
          },
          {
            title: b("ใครจะอยู่ในห้อง", "Who will be in the room"),
            text: b(
              ["อรุณ · หัวหน้ากะดึก ไลน์ Extrusion 2 (คนที่ตัดสินใจ) และวิศวกรคุณภาพกระบวนการจากฝ่าย Quality"],
              ["Arun · Night-shift Supervisor, Extrusion Line 2 (the person who decides) and the Process Quality Engineer."]
            ),
          },
          {
            title: b("บทบาทของคุณในห้องประชุม", "Your part in the meeting"),
            text: b(
              ["อรุณเป็นคนนำ คุณพูดเมื่อ Quality ถามคุณ หรือเมื่อคุยกันเรื่องการทำงานจริงที่ไลน์ ถ้า Quality คุยแต่กับอรุณ ให้เงียบไว้ ถ้าอรุณถูกต้อนอย่างไม่ยุติธรรม ให้ช่วยเขา"],
              ["Arun leads. You speak when Quality asks you, or when the talk turns to how the line really runs. If Quality only talks to Arun, stay quiet. If Arun is put on the spot unfairly, back him up."]
            ),
          },
          {
            title: b("ความรู้สึกก่อนเข้าห้องประชุม", "How you feel walking into this meeting"),
            text: b(
              ["เงียบและระวังตัวเมื่ออยู่ต่อหน้า Quality คุณคิดว่าการวัดก็สมเหตุสมผล แต่ไม่มีใครถามคนที่ต้องลงมือทำเลย"],
              ["Quiet and careful in front of Quality. You think the check is fair — but nobody has asked the people who would do it."]
            ),
          },
          {
            title: b("สิ่งที่สำคัญสำหรับคุณ", "What matters to you"),
            bullets: b(
              ["ได้รับการยอมรับว่าเป็นผู้รู้เรื่องไลน์", "ไม่ถูกโทษ", "การวัดที่ไม่ทำให้การเริ่มเดินไลน์ช้าลง"],
              ["Being treated as the expert on the line.", "Not being blamed.", "A check that doesn't slow the start."]
            ),
          },
          {
            title: b("ประโยคที่คุณอาจพูด", "Things you might say"),
            bullets: b(
              ["“เกจมันช้า ลองมาทำตอนสี่ทุ่มดูสิ”", "“ถ้าดูแล้วแปลก ๆ เราก็ดูด้วยตาอยู่แล้ว”", "“ลองถามกะเช้าสิ ว่าเกจเขาใช้เวลากี่นาที”"],
              ["“The gauge takes too long — you try it at ten at night.”", "“We check by eye when it looks wrong.”", "“Ask the day shift how long their gauge takes.”"]
            ),
          },
          {
            title: b("เมื่อไรจะช่วย", "When you help"),
            text: b(
              ["ถ้า Quality ถามความเห็นคุณ และรับไอเดียเรื่องตั้งศูนย์ตอนวอร์มเครื่อง ให้บอกว่าคุณจะเริ่มทำวันจันทร์ ซึ่งจะทำให้อรุณตอบตกลงได้ง่ายขึ้น"],
              ["If Quality asks your view and takes up the warm-up idea, say you will run it on Monday — that makes it easy for Arun to say yes."]
            ),
            tone: "firm",
          },
        ],
        flow: b(
          [
            "เตรียมตัวคนเดียวบนกระดาษ: กรอกแผ่น B ในสมุดงาน (หน้า 27–28) เข้าไปเป็นคนคนนั้น — วันของเขา ประโยคแรกที่เขาจะพูด และอะไรที่จะทำให้เขาเปิดใจหรือปิดใจ",
            "Quality เป็นคนเริ่ม คุยกันประมาณ 10 นาที",
            "ทำให้ยาก: ปฏิเสธอย่างน้อย 2 ครั้ง ด้วยเหตุผลจริง เช่น ไม่มีเวลา ไม่ใช่เรื่องของฉัน ทำไมต้องตอนนี้ ตอบตกลงเมื่อเอกสารนี้บอกว่าตกลงเท่านั้น การตอบตกลงเพราะเกรงใจทำให้รอบนี้เสียเปล่า",
            "หลังจบ: ให้ฟีดแบ็ก Quality ในแผ่น B — คะแนน 3 ข้อ อะไรได้ผล อะไรทำให้คุณปิดใจ และจังหวะที่คุณพร้อมจะตอบตกลง จากนั้นตอบคำถาม 3 ข้อกับทั้งห้อง และดูตัวอย่างคำตอบ",
          ],
          [
            "Get ready alone, on paper: fill Sheet B in your workbook (pages 27–28). Get into the person — their day, their first line, what would open or close them.",
            "Quality starts. The conversation runs for about 10 minutes.",
            "Make it hard: say no at least twice, with real reasons — no time, not my problem, why now. Say yes only when your brief says yes. A polite yes wastes the round.",
            "Afterwards: give Quality your feedback on Sheet B — three ratings, what worked, what closed you, and the moment you would have said yes. Then three questions for the room, and the model answer.",
          ]
        ),
        secret: {
          title: b("มีแค่คุณที่รู้เรื่องนี้", "ONLY YOU KNOW THIS"),
          text: b(
            [
              "มีวิธีแก้ง่าย ๆ ถ้ามีคนเริ่มตั้งศูนย์เกจระหว่างวอร์มเครื่อง ก่อนดอกยางเส้นแรก 10 นาที เกจจะพร้อมทันเวลา และการวัดก็ไม่ทำให้ยอดผลิตหายเลย คุณไม่เคยพูด เพราะไม่มีใครถาม",
            ],
            [
              "There is an easy fix. If someone starts zeroing the gauge during warm-up, ten minutes before the first strip, it is ready on time and the check costs no output. You have never said it, because no one asked you.",
            ]
          ),
          when: b(
            "จะบอกเมื่อไร: บอกก็ต่อเมื่อ Quality ถามคุณโดยตรงว่าการเริ่มเดินไลน์ทำอย่างไร หรืออะไรจะทำให้การวัดง่ายขึ้น",
            "When you tell it: Only if Quality asks you directly how start-up works, or what would make the check easy."
          ),
        },
      },
    ],
  },
  {
    id: 2,
    available: true,
    title: b(
      "รอบที่ 2 · เคสสำนักงานใหญ่ · ล็อตที่ถูกกักไว้",
      "Round 2 · head-office version · The shipment on hold"
    ),
    subtitle: b(
      "ลูกค้ากองรถรายใหญ่ · ยาง 1,200 เส้นถูกกัก · ส่งวันศุกร์ 07:00",
      "Fleet customer · 1,200 tyres on hold · Friday 07:00 delivery"
    ),
    shared: null,
    roles: [
      {
        id: "A",
        pdfText: PDF_TEXT["2A"],
        blocks: DOC_BLOCKS["2A"],
        tone: "blue",
        code: b("บท A · QUALITY", "ROLE A · QUALITY"),
        name: b("Quality", "Quality"),
        play: b("วิศวกรคุณภาพฝั่งลูกค้า (Customer Quality)", "Customer Quality Engineer"),
        teaser: b("คนเปิดบทสนทนา · ต้องการตรวจซ้ำก่อนปล่อยล็อต", "Opens the conversation · wants re-inspection before release"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "B",
        pdfText: PDF_TEXT["2B"],
        blocks: DOC_BLOCKS["2B"],
        tone: "amber",
        code: b("บท B · คนที่ตัดสินใจ", "ROLE B · THE PERSON WHO DECIDES"),
        name: b("นิสา", "Nisa"),
        play: b("Key Account Manager ฝ่ายขายลูกค้าฟลีต", "Key Account Manager, Fleet Sales"),
        teaser: b("เจ้าของออร์เดอร์ · ต้องการปล่อยของตามกำหนด", "Owns the order · wants the shipment released on time"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "C",
        pdfText: PDF_TEXT["2C"],
        blocks: DOC_BLOCKS["2C"],
        tone: "green",
        code: b("บท C · เพื่อนร่วมงานในห้องประชุม", "ROLE C · A COLLEAGUE IN THE MEETING"),
        name: b("วนิดา", "Wanida"),
        play: b("เจ้าหน้าที่วางแผนการขนส่ง ฝ่ายซัพพลายเชน", "Delivery Planner, Supply Chain"),
        teaser: b("เฉพาะเล่นกัน 3 คน · ถือกำหนดการรถและเวลาสุดท้าย", "Only in a group of three · owns the truck and the deadline"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
    ],
  },
  {
    id: 3,
    available: true,
    title: b(
      "รอบที่ 3 · เคสโรงงาน · 90 นาที ในเดือนที่งานหนักที่สุด",
      "Round 3 · plant version · Ninety minutes in peak month"
    ),
    subtitle: b(
      "มาตรฐานตรวจแก้มยางใหม่ · audit ใน 3 สัปดาห์ · อบรม 24 คน 4 กะ",
      "New sidewall visual standard · audit in 3 weeks · 24 inspectors across 4 shifts"
    ),
    shared: null,
    roles: [
      {
        id: "A",
        pdfText: PDF_TEXT["3A"],
        blocks: DOC_BLOCKS["3A"],
        tone: "blue",
        code: b("บท A · QUALITY", "ROLE A · QUALITY"),
        name: b("Quality", "Quality"),
        play: b("วิศวกรคุณภาพ ฝ่ายตรวจขั้นสุดท้าย", "Quality Engineer, Final Inspection"),
        teaser: b("คนขอเวลาอบรม · ต้องการให้ audit ผ่านก่อนมาตรฐานใหม่มีผล", "Asks for training time · needs the audit to pass before the new standard starts"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "B",
        pdfText: PDF_TEXT["3B"],
        blocks: DOC_BLOCKS["3B"],
        tone: "amber",
        code: b("บท B · คนที่ตัดสินใจ", "ROLE B · THE PERSON WHO DECIDES"),
        name: b("คาร์ลอส", "Carlos"),
        play: b("ผู้จัดการฝ่ายผลิต", "Production Manager"),
        teaser: b("เจ้าของคนและกำหนดการผลิต · ต้องการรักษายอดในเดือนงานหนัก", "Owns the people and the production plan · protects output in the peak month"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "C",
        pdfText: PDF_TEXT["3C"],
        blocks: DOC_BLOCKS["3C"],
        tone: "green",
        code: b("บท C · เพื่อนร่วมงานในห้องประชุม", "ROLE C · A COLLEAGUE IN THE MEETING"),
        name: b("พลอย", "Ploy"),
        play: b("หัวหน้ากะ ฝ่ายตรวจขั้นสุดท้าย", "Shift Leader, Final Inspection"),
        teaser: b("เฉพาะเล่นกัน 3 คน · รู้ปัญหาของแต่ละกะและตัวอย่างก้ำกึ่ง", "Only in a group of three · knows each shift's constraints and the boundary samples"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
    ],
  },
  {
    id: 4,
    available: true,
    title: b(
      "รอบที่ 4 · เคสสำนักงานใหญ่ · วันเปิดตัว",
      "Round 4 · head-office version · The launch date"
    ),
    subtitle: b(
      "เปิดตัว 6 ขนาดใน 4 สัปดาห์ · ขนาด 18 นิ้วยังก้ำกึ่ง · แคมเปญจองไว้แล้ว",
      "Six sizes launch in four weeks · 18-inch still borderline · campaign already booked"
    ),
    shared: null,
    roles: [
      {
        id: "A",
        pdfText: PDF_TEXT["4A"],
        blocks: DOC_BLOCKS["4A"],
        tone: "blue",
        code: b("บท A · QUALITY", "ROLE A · QUALITY"),
        name: b("Quality", "Quality"),
        play: b("ผู้จัดการคุณภาพ ฝ่ายอนุมัติปล่อยสินค้า", "Quality Manager, Product Release"),
        teaser: b("คนเซ็นปล่อยขาย · ต้องการเลื่อนขนาด 18 นิ้วออกไปก่อน", "Signs off every size · wants the 18-inch held back until testing finishes"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "B",
        pdfText: PDF_TEXT["4B"],
        blocks: DOC_BLOCKS["4B"],
        tone: "amber",
        code: b("บท B · คนที่ตัดสินใจ", "ROLE B · THE PERSON WHO DECIDES"),
        name: b("กันยา", "Kanya"),
        play: b("หัวหน้าฝ่ายการตลาด ยางรถยนต์นั่ง", "Head of Marketing, Passenger Car Tyres"),
        teaser: b("เจ้าของวันเปิดตัวและแคมเปญ · ต้องการครบ 6 ขนาดตามกำหนด", "Owns the launch date and the campaign · wants all six sizes on time"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
      {
        id: "C",
        pdfText: PDF_TEXT["4C"],
        blocks: DOC_BLOCKS["4C"],
        tone: "green",
        code: b("บท C · เพื่อนร่วมงานในห้องประชุม", "ROLE C · A COLLEAGUE IN THE MEETING"),
        name: b("ธนินท์", "Tanin"),
        play: b("ผู้จัดการช่องทางดีลเลอร์", "Dealer Channel Manager"),
        teaser: b("เฉพาะเล่นกัน 3 คน · รู้ยอดจองล่วงหน้าและความเชื่อใจของดีลเลอร์", "Only in a group of three · knows dealer pre-orders and their trust"),
        warn: null, goal: null, sections: [], flow: null, secret: null,
      },
    ],
  },

];

const RR_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700;800;900&display=swap";
const RR_PROMPT_STACK = '"Prompt","Anuphan",ui-sans-serif,sans-serif';
const RR_THEME_ROOT = `:root{--bg:#f4f6fb;--card:#ffffff;--ink:#182235;--muted:#61708a;--line:#e3e8f2;--brand:#3355d6;--blue:#3355d6;--amber:#d4a53a;--green:#20865c;--soft-blue:#eef2ff;--soft-amber:#fff8e1;--soft-green:#eaf5f0;--mono:${RR_PROMPT_STACK}}`;

const RR_STORE_LANG = "rr-lang";

function rrStorageGet(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

function rrStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function rrReadLang() {
  const l = rrStorageGet(RR_STORE_LANG);
  return l === "en" || l === "th" ? l : "th";
}

/** ลบคีย์เก่า — ความคืบหน้ากิจกรรม 1 ไม่เก็บข้ามการรีเฟรช */
function rrClearProgress() {
  ["rr-unlocked", "rr-round", "rr-visited", "rr-selected", "rr-screen"].forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  });
}

function usePromptFonts() {
  useEffect(() => {
    if (document.querySelector('link[data-rr-fonts], link[href*="family=Prompt"]')) return;
    if (!document.querySelector('link[href="https://fonts.gstatic.com"][rel="preconnect"]')) {
      const preconnect = document.createElement("link");
      preconnect.rel = "preconnect";
      preconnect.href = "https://fonts.gstatic.com";
      preconnect.crossOrigin = "anonymous";
      document.head.appendChild(preconnect);
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = RR_FONTS_HREF;
    link.dataset.rrFonts = "1";
    document.head.appendChild(link);
  }, []);
}

const CSS = `
@import url("${RR_FONTS_HREF}");
${RR_THEME_ROOT}
*{box-sizing:border-box}
body{margin:0}
.rr{font-family:${RR_PROMPT_STACK} !important;color:var(--ink);background:var(--bg) !important;min-height:100vh;padding:32px 18px 72px}
.rr-wrap{max-width:1120px;margin:0 auto}
.rr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.stepper{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0 0;padding:12px 16px;background:var(--card);border:1px solid var(--line);border-radius:12px}
.step{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--muted)}
.step-num{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-family:var(--mono);font-size:12px;background:#eef2ff;color:var(--brand)}
.step.active{color:var(--brand)}
.step.active .step-num{background:var(--brand);color:#fff;box-shadow:0 0 0 3px var(--soft-blue)}
.step.done .step-num{background:var(--green);color:#fff}
.step-line{flex:1;min-width:12px;height:1px;background:var(--line)}
.docbar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding:0;margin:14px 0 0}
.actbadge{font-family:var(--mono);font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#fff;background:var(--green);border-radius:99px;padding:5px 12px}
.homebtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:2px solid var(--brand);background:var(--brand);color:#fff;border-radius:12px;padding:10px 18px;font-size:13px;font-weight:800;font-family:var(--mono);letter-spacing:.02em;cursor:pointer;box-shadow:0 4px 16px #3355d64a;transition:transform .16s,box-shadow .16s,background .16s;flex-shrink:0}
.homebtn:hover{background:#2a48c4;border-color:#2a48c4;transform:translateY(-1px);box-shadow:0 8px 22px #3355d65c}
.homebtn:active{transform:translateY(0);box-shadow:0 3px 10px #3355d642}
.resetprog{border:0;background:transparent;color:var(--muted);border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;font-family:var(--mono);cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.resetprog:hover{color:#b33c3c}
.docwrap{display:grid;grid-template-columns:minmax(230px,0) 1fr;gap:16px;align-items:start;margin-top:12px}
.docsidebar{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 12px;align-self:start}
.docsidebar-title{margin:0 0 12px 10px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--ink)}
.docsidebar-list{display:flex;flex-direction:column;gap:6px}
.docfile{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:11px 12px;background:transparent;border:1px solid transparent;border-radius:10px;cursor:pointer;font-family:var(--mono);font-size:13px;transition:.15s}
.docfile:hover{background:var(--soft-blue)}
.docfile.on{border-color:var(--brand);background:var(--soft-amber);box-shadow:0 0 0 1px var(--line)}
.docfile-icon{font-size:18px;line-height:1;flex:0 0 18px}
.docfile-body{display:flex;flex-direction:column;gap:2px;min-width:0}
.docfile-name{display:block;color:var(--ink);font-weight:800;line-height:1.3;font-size:13px}
.docfile-meta{display:block;font-size:11px;color:var(--muted);line-height:1.3;letter-spacing:.04em}
.docfile.on .docfile-name{color:var(--brand)}
.docmain{min-width:0}
.round-step{margin:18px 0 26px}
.roundbar{display:flex;gap:10px;flex-wrap:wrap}

.rr-kicker{font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--brand);font-family:var(--mono)}
.rr h1{font-size:clamp(23px,3.4vw,34px);margin:6px 0 6px;line-height:1.25}
.langbar{display:flex;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:4px;box-shadow:0 2px 14px #00000020}
.langbar button{border:0;background:transparent;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:800;color:var(--muted);cursor:pointer}
.langbar button.on{background:var(--brand);color:#fff;box-shadow:0 0 0 2px var(--line)}
.roundbar{display:flex;gap:10px;flex-wrap:wrap}
.roundtab{flex:1;min-width:210px;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:15px 17px;cursor:pointer;transition:.18s;box-shadow:0 2px 10px #00000018}
.roundtab:hover{transform:translateY(-2px);border-color:#2b3c5c}
.roundtab.on{border-color:var(--brand);background:var(--soft-amber);box-shadow:0 0 0 1px var(--brand);}
.roundtab-top{display:flex;align-items:center;gap:10px;font-weight:800}
.roundnum{width:28px;height:28px;border-radius:9px;background:#eef2ff;color:var(--brand);display:grid;place-items:center;font-size:13px;font-family:var(--mono)}
.roundtab.on .roundnum{background:var(--brand);color:#fff}
.roundtab small{display:block;margin-top:7px;color:var(--muted);font-size:12px;line-height:1.5}
.roundtab.locked{opacity:.62;cursor:not-allowed;background:transparent}
.roundtab.locked:hover{transform:none}
.roundtab.locked .roundnum{background:#eceff5;color:#9aa4b6}
.roundtab.played{border-color:#bfe6cf;background:var(--soft-green)}
.roundtab.played.on{border-color:var(--brand);background:var(--soft-amber)}
.playedmark{display:inline-flex;align-items:center;gap:3px;margin-left:auto;font-size:9px;font-weight:900;color:#1d7a45;background:#e8f7ee;border:1px solid #bfe6cf;border-radius:99px;padding:2px 7px;white-space:nowrap}
.roundtab:disabled{box-shadow:none}
.cardhead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%}
.readmark{font-size:10px;font-weight:800;color:#1d7a45;background:#e8f7ee;border-radius:6px;padding:4px 8px}
.docmain{margin-top:8px}
.sectionhead{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin:0 0 22px;box-shadow:0 4px 18px #1a2b500c}
.sectionhead h2{font-size:clamp(17px,2.5vw,20px);margin:0 0 8px;line-height:1.35;color:var(--ink)}
.sectionsub{margin:0;font-size:13px;color:var(--muted);line-height:1.6;max-width:62ch}
.openrow{margin:28px 0 0;display:flex;justify-content:center}
.openrow-bar{display:flex;flex-direction:column;align-items:stretch;gap:12px;width:100%;max-width:min(100%,440px)}
.openrow-bar.openrow-bar--split{max-width:min(100%,520px)}
@media(min-width:960px){
  .openrow-bar.openrow-bar--split{flex-direction:row;flex-wrap:wrap;justify-content:center;max-width:min(100%,920px);gap:14px}
  .openrow-bar.openrow-bar--split .openbtn{flex:1 1 220px;min-width:min(100%,220px);max-width:100%}
  .openrow-bar.openrow-bar--split .openbtn.finish{flex:1 1 220px;min-width:min(100%,220px)}
}
.openbtn{border:2px solid var(--line);border-radius:14px;padding:14px 18px;font-weight:800;font-size:14px;color:var(--ink);background:var(--card);font-family:var(--mono);letter-spacing:.04em;cursor:pointer;transition:.18s;width:100%;min-height:52px;white-space:normal;line-height:1.4;text-align:center}
.openbtn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 22px #1a2b5018;border-color:#b8c4dc}
.openbtn.primary{color:var(--brand);border-color:color-mix(in srgb,var(--brand) 35%,var(--line));background:var(--soft-blue)}
.openbtn.primary.ready{background:var(--brand);color:#fff;border-color:var(--brand);font-size:15px;box-shadow:0 8px 24px #3355d652,0 0 0 4px #3355d614;animation:rr-pulse 2.2s ease-in-out infinite}
.openbtn.primary.ready:hover{transform:translateY(-2px);box-shadow:0 12px 28px #3355d665,0 0 0 5px #3355d61a}
.openbtn.finish{color:var(--green);border-color:color-mix(in srgb,var(--green) 40%,var(--line));background:var(--soft-green);animation:none}
.openbtn.finish:hover{background:var(--green);color:#fff;border-color:var(--green);box-shadow:0 8px 22px #20865c45}
.openbtn:disabled{color:var(--muted);border-color:#dce1eb;background:#f6f8fc;cursor:not-allowed;opacity:.85;box-shadow:none;animation:none;transform:none}
.answersrow{margin:20px 0 0;display:flex;justify-content:center}
.answersbtn{border:2px solid var(--green);border-radius:14px;padding:12px 24px;font-weight:800;font-size:14px;color:var(--green);background:var(--soft-green);font-family:var(--mono);letter-spacing:.04em;cursor:pointer;transition:.18s}
.answersbtn:hover{background:var(--green);color:#fff;box-shadow:0 6px 20px #20865c40}
@keyframes rr-pulse{0%,100%{box-shadow:0 6px 20px #3355d659,0 0 0 4px #3355d61a}50%{box-shadow:0 6px 20px #3355d659,0 0 0 8px #3355d60d}}
.grid{display:grid;grid-template-columns:1fr;gap:16px;align-items:stretch}
@media(min-width:640px){.grid{grid-template-columns:repeat(3,1fr);gap:14px}}
@media(min-width:1024px){.grid{gap:18px}}
.card{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 4px 16px #1a2b5010;transition:transform .18s,box-shadow .18s,border-color .18s}
.card:hover{transform:translateY(-3px);box-shadow:0 12px 28px #1a2b5018}
.card.sel{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));box-shadow:0 14px 32px color-mix(in srgb,var(--accent) 22%,#00000000),0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
.card-main{flex:1;width:100%;text-align:left;border:0;background:linear-gradient(165deg,var(--soft) 0%,var(--card) 55%);padding:20px 20px 18px;cursor:pointer;display:flex;flex-direction:column;color:inherit;min-height:240px}
.card:not(.sel) .card-main:hover{background:linear-gradient(165deg,var(--soft) 0%,#fafbfe 100%)}
.card.sel .card-main{background:linear-gradient(165deg,var(--soft) 0%,var(--card) 70%)}
.strip{height:5px;background:var(--accent);flex-shrink:0}
.rolebadge{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border-radius:12px;background:var(--accent);color:#fff;font-size:22px;font-weight:800;line-height:1;box-shadow:0 4px 12px color-mix(in srgb,var(--accent) 45%,#00000000)}
.chip{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.06em;color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--card));border:1px solid color-mix(in srgb,var(--accent) 35%,var(--line));padding:6px 10px;border-radius:8px;text-transform:uppercase;line-height:1.3;flex:1;min-width:0}
.cardhead{align-items:flex-start}
.readmark{margin-left:auto;flex-shrink:0}
.card h3{font-size:clamp(20px,2.2vw,22px);margin:14px 0 6px;color:var(--ink);font-family:var(--mono);font-weight:800;line-height:1.2}
.play{margin:0 0 16px;font-size:13px;font-weight:500;color:var(--muted);line-height:1.55;flex:1}
.arrow{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;background:var(--accent);color:#fff;font-size:12px;font-weight:800;padding:12px 14px;box-shadow:0 4px 14px color-mix(in srgb,var(--accent) 35%,#00000000);transition:.18s;line-height:1.4;text-align:center;white-space:normal;word-break:break-word;hyphens:auto}
.card:hover .arrow:not(.on){transform:translateY(-1px)}
.arrow.on{background:var(--card);color:var(--accent);border:2px solid var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 15%,transparent)}
.linkbtn{border:0;background:transparent;color:var(--brand);font-weight:700;font-size:13px;cursor:pointer;padding:6px 0;text-decoration:underline;text-underline-offset:3px}
.notice{background:var(--card);border:1px dashed var(--line);border-radius:14px;padding:18px;color:var(--muted);font-size:13px;line-height:1.7;margin-top:14px}
.cf-overlay{position:fixed;inset:0;background:#0d1729b8;display:flex;align-items:center;justify-content:center;padding:18px;z-index:60;backdrop-filter:blur(2px)}
.cf-dialog{background:var(--card);border:1px solid var(--line);border-radius:16px;width:min(480px,100%);padding:24px;box-shadow:0 24px 60px #00000040}
.cf-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cf-stamp{font-family:var(--mono);font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--brand);border:2px solid var(--brand);border-radius:6px;padding:4px 10px;transform:rotate(-4deg)}
.cf-head h2{margin:0;font-size:20px;font-family:var(--mono)}
.cf-text{margin:16px 0 0;font-size:14px;line-height:1.7;color:var(--ink)}
.cf-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:22px}
.cf-cancel{border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:10px;padding:10px 18px;font-weight:800;font-size:13px;cursor:pointer}
.cf-confirm{border:0;background:var(--brand);color:#fff;border-radius:10px;padding:10px 18px;font-weight:800;font-size:13px;cursor:pointer}
.overlay{position:fixed;inset:0;background:#0d1729e6;display:flex;align-items:center;justify-content:center;padding:18px;z-index:50;backdrop-filter:blur(3px)}
.modal{position:relative;background:var(--card);background-image:radial-gradient(ellipse 120% 220% at 50% 0%,rgba(212,165,58,.06),transparent 55%),radial-gradient(ellipse 120% 220% at 50% 100%,rgba(90,140,241,.05),transparent 55%);border:1px solid var(--line);border-radius:18px;width:min(940px,94vw);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 28px 70px #0000002e}
.docstamp{position:absolute;top:26px;right:26px;transform:rotate(14deg);font-family:var(--mono);font-size:34px;font-weight:900;letter-spacing:2px;text-transform:uppercase;color:var(--brand);opacity:.55;pointer-events:none;white-space:nowrap;border:3px solid var(--brand);border-radius:8px;padding:5px 14px}
.mhead{padding:22px 28px 18px;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:14px;align-items:stretch;flex-shrink:0}
.mhead-tools{display:flex;align-items:center;gap:8px;justify-content:space-between;width:100%;flex-shrink:0}
.mhead-title{min-width:0;align-self:flex-start}
.mhead h2{margin:8px 0 0;font-size:26px;font-family:var(--mono);font-weight:800;letter-spacing:.03em;color:var(--ink)}
.mhead p{margin:6px 0 0;font-size:13px;color:var(--muted)}
.docmeta{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--line);font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.05em;font-weight:700}
.mhead-tools .langbar{background:var(--bg);border-color:var(--line);box-shadow:none;padding:3px}
.mhead-tools .langbar button{padding:5px 11px;font-size:12px}
.xbtn{border:1px solid var(--line);background:var(--card);width:34px;height:34px;border-radius:10px;font-size:19px;cursor:pointer;color:var(--muted)}
.tabs{display:flex;gap:4px;padding:10px 20px 0;border-bottom:1px solid var(--line);overflow-x:auto;flex-shrink:0}
.tabs button{border:0;background:transparent;padding:10px 13px;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}
.tabs button.on{color:var(--brand);border-bottom-color:var(--brand)}
.tabs .lock{color:#a06b12}
.mbody{position:relative;padding:26px 28px 30px;overflow-y:auto;line-height:1.75;font-size:14px;flex:1 1 auto;min-height:0}
.mbody::after{content:"";position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--brand) 30%,var(--brand) 70%,transparent);opacity:.5}
.mbody h4{margin:0 0 10px;font-size:15px}
.mbody p{margin:0 0 12px}
.mbody ul{margin:8px 0 14px;padding-left:20px}
.mbody li{margin:5px 0}
.sec{margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.sec:last-child{border-bottom:0}
.sec.firm{background:#fff6f2;border-left:4px solid #e0723f;border-radius:8px;padding:12px 14px}
.sec.firm h4{color:var(--brand)}
.tablewrap{overflow-x:auto;margin:12px 0 18px}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{border:1px solid var(--line);padding:9px 11px;text-align:left;vertical-align:top;line-height:1.6}
th{background:#eef2ff;color:var(--brand);font-size:12px}
.secretbox{background:var(--soft-amber);border:1px solid var(--brand);border-radius:14px;padding:20px}
.doc-h{font-weight:800;color:var(--ink);line-height:1.4;margin:20px 0 8px}
.doc-h.lvl1{font-size:16px;padding:8px 0;border-bottom:2px solid var(--brand)}
.doc-h.lvl2{font-size:14px;padding-left:10px;border-left:4px solid var(--brand)}
.doc-p{margin:0 0 12px}
.doc-note{margin:0 0 12px;font-size:13px;color:var(--muted);font-style:italic}
.doc-meta{margin:6px 0;text-align:center;font-size:10px;color:var(--muted);letter-spacing:.02em;font-family:var(--mono)}
.doc-table-wrap{overflow-x:auto;margin:10px 0 18px}
.doc-table{border-collapse:collapse;width:100%;font-size:13px}
.doc-table th{background:#eef2ff;color:var(--brand);font-size:12px;text-align:left;padding:9px 11px;border-color:#d3dcf3;width:32%}
.doc-table td{padding:9px 11px;border:1px solid var(--line);vertical-align:top;line-height:1.6}
.doc-table tbody tr:nth-child(even){background:#fafbfe}
.doc-ul,.doc-ol{margin:6px 0 14px;padding-left:22px}
.doc-ul li,.doc-ol li{margin:5px 0;line-height:1.65}
.doc-ul{list-style:disc}
.doc-ol{list-style:decimal}
.callout{border-radius:12px;padding:12px 16px;margin:14px 0 18px;border:1px solid transparent}
.callout .doc-h{margin-top:0}
.callout-warn{background:#fff4e5;border-color:#f0d3a4;color:#7a4b12}
.callout-goal{background:#eaf7f0;border-color:#bfe3cf;color:#1c6848}
.callout-firm{background:#fff0ea;border-color:#f2c9b5;color:#9c4a22}
.callout-secret{background:#fff8e1;border-color:var(--brand);color:#7a5a12;box-shadow:inset 4px 0 0 var(--brand)}
.callout-secret .doc-h.lvl1{border-bottom-color:var(--brand)}
.locked{display:grid;place-items:center;text-align:center;gap:10px;padding:26px 16px;background:#fafbfe;border:1px dashed var(--line);border-radius:14px;color:var(--muted)}
.locked strong{color:var(--ink);font-size:15px}
.mfoot{padding:12px 28px 14px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--muted);background:linear-gradient(180deg,var(--card) 0,#f4f6fb 100%);flex-shrink:0;position:relative}
.mfoot span:nth-child(1){font-weight:700;letter-spacing:.04em}
.mfoot::before{content:"";position:absolute;inset:0;border-radius:18px;background:radial-gradient(ellipse 200% 100% at 50% 100%,rgba(212,165,58,.04),transparent 60%)}
@media(max-width:640px){
  .rr{padding:16px 12px 44px}
  .stepper{flex-wrap:nowrap;gap:5px;padding:10px 12px;margin:12px 0 0}
  .step{gap:5px;font-size:11px;white-space:nowrap}
  .step-num{width:20px;height:20px;flex:0 0 20px;font-size:10px}
  .step-line{min-width:6px}
  .round-step{margin:14px 0 20px}
  .docbar{margin:12px 0 0;gap:10px}
  .homebtn{padding:9px 14px;font-size:12px}
  .rr-top{gap:12px;margin-bottom:18px}
  .rr h1{font-size:24px;line-height:1.3}
  .rr-kicker{font-size:10px}
  .langbar button{padding:6px 11px;font-size:12px}
  .sectionhead{padding:14px 16px;margin-bottom:16px}
  .sectionhead h2{font-size:16px;line-height:1.4}
  .sectionsub{font-size:12px}
  .grid{gap:12px}
  .card-main{padding:16px;min-height:220px}
  .openrow{margin-top:20px}
  .openrow-bar.openrow-bar--split{flex-direction:column;max-width:100%}
  .grid{grid-template-columns:1fr}
  .card h3{font-size:20px;margin:10px 0 3px}
  .play{font-size:12px}
  .arrow{margin-top:12px;font-size:13px;padding:11px 12px}
  .roundbar{display:grid;grid-template-columns:1fr;gap:8px}
  .roundtab{min-width:0;padding:10px 12px}
  .roundtab-top{font-size:12px;gap:6px;flex-wrap:nowrap}
  .roundnum{width:22px;height:22px;flex:0 0 22px;font-size:11px;border-radius:7px}
  .roundtab small{font-size:10px;line-height:1.45;margin-top:5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .notice{padding:14px;font-size:12px}
  .overlay{padding:8px;align-items:stretch}
  .modal{width:100%;max-height:94vh;max-height:calc(100dvh - 16px);border-radius:14px}
  .mhead{padding:13px 14px 11px;gap:8px;flex-direction:column}
  .mhead h2{font-size:18px;margin:6px 0 0}
  .mhead p{font-size:11px;line-height:1.5}
  .mhead-tools{gap:6px;width:100%;justify-content:space-between}
  .mhead-tools .langbar{padding:2px}
  .mhead-tools .langbar button{padding:5px 8px;font-size:11px}
  .xbtn{width:30px;height:30px;font-size:17px}
  .mbody{padding:14px 14px 24px;font-size:13px;line-height:1.7}
  .mfoot{padding:10px 14px;font-size:10px}
  .doc-h{font-size:14px;margin:16px 0 6px}
  .doc-h.lvl1{font-size:15px}
  .doc-h.lvl2{font-size:13px}
  .doc-table{min-width:420px;font-size:12px}
  .doc-table th{width:34%;font-size:11px;padding:7px 8px}
  .doc-table td{padding:7px 8px}
  .callout{padding:10px 12px;margin:12px 0 14px}
  .tablewrap,.doc-table-wrap{margin:8px 0 14px}
}
@media(max-width:380px){
  .step{font-size:10px;gap:4px}
  .step-num{width:18px;height:18px;flex-basis:18px;font-size:9px}
  .stepper{padding:9px 10px;gap:4px}
  .mhead{flex-direction:column}
  .mhead-tools{width:100%;justify-content:space-between}
}
`;

function SectionBlock({ sec, lang }) {
  const paragraphs = L(sec.text, lang) || [];
  const bullets = L(sec.bullets, lang) || [];
  return (
    <div className={`sec${sec.tone === "firm" ? " firm" : ""}`}>
      <h4>{L(sec.title, lang)}</h4>
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      {bullets.length > 0 && <ul>{bullets.map((x, i) => <li key={i}>{x}</li>)}</ul>}
    </div>
  );
}

function SharedCase({ shared, lang }) {
  if (!shared) return null;
  return (
    <>
      <div className="sec">
        <h4>{lang === "th" ? "ส่วนที่ 1 · เรื่องราว (ทุกคนอ่านเหมือนกัน)" : "Part 1 · The case (everyone reads the same)"}</h4>
        {L(shared.intro, lang).map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="sec">
        <h4>{lang === "th" ? "เกิดอะไรขึ้น และเมื่อไร" : "What happened, and when"}</h4>
        <div className="tablewrap">
          <table>
            <thead><tr><th>{lang === "th" ? "เมื่อไร" : "WHEN"}</th><th>{lang === "th" ? "เกิดอะไรขึ้น" : "WHAT HAPPENED"}</th></tr></thead>
            <tbody>
              {L(shared.timeline, lang).map(([when, what], i) => <tr key={i}><td><strong>{when}</strong></td><td>{what}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
      <div className="sec">
        <h4>{lang === "th" ? "ตัวเลขที่ทุกคนรู้" : "The numbers everyone can see"}</h4>
        <div className="tablewrap">
          <table>
            <thead><tr><th>{lang === "th" ? "เรื่อง" : "WHAT"}</th><th>{lang === "th" ? "ตัวเลข" : "THE NUMBER"}</th></tr></thead>
            <tbody>
              {L(shared.numbers, lang).map(([k, v], i) => <tr key={i}><td><strong>{k}</strong></td><td>{v}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
      <div className="sec">
        <h4>{lang === "th" ? "การประชุม" : "The meeting"}</h4>
        {L(shared.meeting, lang).map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </>
  );
}

function BlockItem({ blk }) {
  switch (blk.type) {
    case "heading":
      return <div className={`doc-h lvl${blk.level}`}>{blk.text}</div>;
    case "paragraph":
      return <p className="doc-p">{blk.text}</p>;
    case "note":
      return <p className="doc-note">{blk.text}</p>;
    case "table":
      return (
        <div className="doc-table-wrap">
          <table className="doc-table">
            <thead><tr><th>{blk.head[0]}</th><th>{blk.head[1]}</th></tr></thead>
            <tbody>
              {blk.rows.map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td></tr>)}
            </tbody>
          </table>
        </div>
      );
    case "bullets":
      return <ul className="doc-ul">{blk.items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
    case "steps":
      return <ol className="doc-ol" start={blk.start || 1}>{blk.items.map((x, i) => <li key={i}>{x}</li>)}</ol>;
    case "meta":
      return <p className="doc-meta">{blk.text}</p>;
    default:
      return null;
  }
}

function DocView({ blocks }) {
  const visible = blocks.filter((b) => b.type !== "meta");
  const out = [];
  let i = 0;
  while (i < visible.length) {
    const tone = visible[i].tone;
    if (tone) {
      const group = [];
      while (i < visible.length && visible[i].tone === tone) { group.push(visible[i]); i++; }
      out.push(
        <div className={`callout callout-${tone}`} key={`c${out.length}`}>
          {group.map((blk, j) => <BlockItem key={j} blk={blk} />)}
        </div>
      );
    } else {
      out.push(<BlockItem key={i} blk={visible[i]} />);
      i++;
    }
  }
  return <>{out}</>;
}

function Modal({ round, role, lang, onClose, onLang }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={L(role.name, lang)}>
        <div className="docstamp" aria-hidden="true">CLASSIFIED</div>
        <div className="mhead">
          <div className="mhead-tools">
            <div className="langbar" role="group" aria-label={lang === "th" ? "เลือกภาษา" : "Language"}>
              <button className={lang === "th" ? "on" : ""} onClick={() => onLang("th")}>ไทย</button>
              <button className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>EN</button>
            </div>
            <button className="xbtn" onClick={onClose} aria-label="Close">×</button>
          </div>
          <div className="mhead-title">
            <span className="chip">{L(role.code, lang)}</span>
            <h2>{L(role.name, lang)}</h2>
            <p>{L(role.play, lang)} · {L(round.title, lang)}</p>
          </div>
          <div className="docmeta">
            <span>Document No.: RR-{String(round.id).padStart(2, "0")}</span>
          </div>
        </div>
        <div className="mbody">
          {role.blocks ? (
            <DocView blocks={role.blocks[lang] || role.blocks.th} />
          ) : (
            <SharedCase shared={round.shared} lang={lang} />
          )}
        </div>
        <div className="mfoot">
          <span>{lang === "th" ? "เปลี่ยนภาษาได้ที่มุมซ้ายบน" : "Switch language at the top left"}</span>
        </div>
      </div>
    </div>
  );
}


/* ================================================================== *
 * HOME — หน้าแรก (เดิม Home.jsx)
 * ================================================================== */
function makeHome() {
const CSS = `
@import url("${RR_FONTS_HREF}");
${RR_THEME_ROOT}
.home{font-family:${RR_PROMPT_STACK};color:var(--ink);min-height:100vh;padding:36px 20px 56px;background:linear-gradient(180deg,#eef2ff 0%,var(--bg) 38%,#e9f7f0 100%);position:relative;overflow:hidden}
.home::before,.home::after{content:"";position:absolute;border-radius:50%;filter:blur(2px);pointer-events:none}
.home::before{width:320px;height:320px;top:-120px;right:-80px;background:radial-gradient(circle,#3355d615,transparent 70%)}
.home::after{width:380px;height:380px;bottom:-160px;left:-120px;background:radial-gradient(circle,#20865c15,transparent 70%)}
.home-wrap{max-width:880px;margin:0 auto;position:relative}
.home-top{display:flex;justify-content:flex-end;margin-bottom:8px}
.home-lang{display:flex;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:4px}
.home-lang button{border:0;background:transparent;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;color:var(--muted);cursor:pointer}
.home-lang button.on{background:var(--brand);color:#fff}
.home-hero{text-align:center;margin:18px 0 32px}
.home-act{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-size:11px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#fff;background:var(--green);border-radius:99px;padding:7px 16px;margin-bottom:18px}
.home-act::before{content:"●";font-size:8px}
.home-kicker{font-family:var(--mono);font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--brand);margin-bottom:10px}
.home h1{font-size:clamp(30px,5vw,46px);line-height:1.2;margin:0 0 14px;letter-spacing:-.02em}
.home-sub{font-size:16px;color:var(--muted);line-height:1.7;margin:0 auto;max-width:620px}
.home-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.hcard{position:relative;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:26px;box-shadow:0 6px 24px #1a2b500d;transition:.2s;display:flex;flex-direction:column;overflow:hidden}
.hcard::before{content:"";position:absolute;top:0;left:0;right:0;height:5px;background:var(--accent)}
.hcard:hover{transform:translateY(-4px);box-shadow:0 16px 36px #1a2b5020;border-color:color-mix(in srgb,var(--accent) 40%,var(--line))}
.hcard-top{display:flex;align-items:center;gap:14px;margin-bottom:16px}
.hicon{width:54px;height:54px;flex:0 0 54px;border-radius:15px;display:grid;place-items:center;font-size:26px;background:var(--soft);border:1px solid color-mix(in srgb,var(--accent) 30%,var(--line))}
.hnum{font-family:var(--mono);font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}
.hcard h2{margin:3px 0 0;font-size:20px;line-height:1.3}
.hdesc{margin:0 0 18px;font-size:13px;color:var(--muted);line-height:1.7;flex:1}
.htags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:20px}
.htag{font-size:11px;font-weight:700;color:var(--muted);background:var(--soft);border:1px solid var(--line);border-radius:99px;padding:4px 10px}
.hgo{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:12px;padding:12px 18px;font-size:14px;font-weight:800;font-family:var(--mono);color:#fff;background:var(--accent);cursor:pointer;transition:.15s;width:100%}
.hgo:hover{filter:brightness(1.08);box-shadow:0 6px 18px color-mix(in srgb,var(--accent) 35%,transparent)}
.hfoot{text-align:center;margin-top:30px;font-size:11px;color:var(--muted);font-family:var(--mono)}
@media(max-width:640px){.home{padding:22px 14px 40px}.home-cards{grid-template-columns:1fr}.hcard{padding:20px}.home h1{font-size:28px}}
`;

const A1 = {
  icon: "💬",
  num: { th: "01 · 4 รอบ", en: "01 · 4 rounds" },
  th: {
    title: "อ่านคน แล้วตอบใจเย็น",
    desc: "4 สถานการณ์จริงจากโรงงานและสำนักงานใหญ่ เลือกรอบ เลือกบทของคุณ เปิดเอกสารลับอ่านคนเดียว แล้วดูเฉลยหลังครบทั้ง 4 รอบ",
    tags: ["เลือกบท A/B/C", "เอกสารลับ", "เฉลย 4 รอบ"],
    cta: "เริ่ม กิจกรรมที่ 1 →",
  },
  en: {
    title: "Read the person. Reply calmly.",
    desc: "Four real cases from the plant and head office. Pick a round, choose your role, read your confidential brief, then reveal the model answers after all four rounds.",
    tags: ["Pick A/B/C", "Confidential", "4-round answers"],
    cta: "Start activity 1 →",
  },
};

const A2 = {
  icon: "🎨",
  num: { th: "02 · การ์ด A–D", en: "02 · Cards A–D" },
  th: {
    title: "วาดตามคำบรรยาย",
    desc: "การ์ดภาพ 4 ใบ คว่ำหน้าลง ให้คู่หันหลังให้กัน ฝ่ายหนึ่งอธิบายรูปร่างโดยไม่บอกว่าคืออะไร อีกฝ่ายวาดตาม รอบ A ห้ามพูด รอบ B ถามได้",
    tags: ["การ์ด A–D", "หันหลังให้กัน", "2 รอบ"],
    cta: "เริ่ม กิจกรรมที่ 2 →",
  },
  en: {
    title: "Back-to-back drawing",
    desc: "Four face-down picture cards. Sit back to back: one describes the shape without naming it, the other draws. Round A — no questions. Round B — ask anything.",
    tags: ["4 cards", "Back-to-back", "2 rounds"],
    cta: "Start activity 2 →",
  },
};

function Card({ data, lang, onClick, accent, soft }) {
  const t = data[lang];
  return (
    <div className="hcard" style={{ "--accent": accent, "--soft": soft }}>
      <div className="hcard-top">
        <div className="hicon">{data.icon}</div>
        <div>
          <div className="hnum">{data.num[lang] || data.num.en}</div>
          <h2>{t.title}</h2>
        </div>
      </div>
      <p className="hdesc">{t.desc}</p>
      <div className="htags">{t.tags.map((x) => <span className="htag" key={x}>{x}</span>)}</div>
      <button className="hgo" onClick={onClick}>{t.cta}</button>
    </div>
  );
}

function Home({ onStart, onStart2, lang, onLang }) {
  usePromptFonts();

  const heroTitle = lang === "th" ? "ฝึกอ่านคน แล้วตอบอย่างใจเย็น" : "Read the person. Reply calmly.";
  const heroSub = lang === "th"
    ? "สองชุดสั้น ๆ เพื่อฝึกการสังเกตคนและการสื่อสาร เลือกชุดที่เหมาะกับคุณแล้วเริ่มได้เลย"
    : "Two short activities to practise reading people and communicating. Pick the one that fits and begin.";

  return (
    <div className="home">
      <style>{CSS}</style>
      <div className="home-wrap">
        <div className="home-top">
          <div className="home-lang" role="group" aria-label="Language">
            <button className={lang === "th" ? "on" : ""} onClick={() => onLang("th")}>ไทย</button>
            <button className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>EN</button>
          </div>
        </div>

        <div className="home-hero">
          <h1>{heroTitle}</h1>
          <p className="home-sub">{heroSub}</p>
        </div>

        <div className="home-cards">
          <Card data={A1} lang={lang} onClick={onStart} accent="var(--brand)" soft="var(--soft-blue)" />
          <Card data={A2} lang={lang} onClick={onStart2} accent="var(--green)" soft="var(--soft-green)" />
        </div>

      </div>
    </div>
  );
}
  return Home;
}
export const Home = makeHome();

/* ================================================================== *
 * ACTIVITY 2 — Back-to-back drawing (เดิม Activity2.jsx)
 * ================================================================== */
function makeActivity2() {
/* ------------------------------------------------------------------ *
 * Activity2.jsx
 * activitiesที่ 2 · Back-to-back drawing cards A–D
 * เนื้อหาครบจาก "★ 6 · Back-to-back drawing cards A–D, separate handout,
 * face down (4 pp).pptx" — ข้อความทุกตัวอักษร + รูป Picture A–D
 * ที่ recreate จาก shape/vector ในสไลด์ (SVG ตามพิกัด EMU เดิม)
 * ------------------------------------------------------------------ */

const FOOTER = "Designed by Thepparith (Teejay) Senamngern · 3 Dec 2026";

const T = (th, en) => ({ th, en });
const L = (v, lang) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en ?? "" : v ?? "");

/* คำแนะนำบนการ์ดทุกใบ (จากสไลด์ 1–4 ทุกหน้า) */
const CARD_TEXT = {
  rule1: T("🚫 ห้ามให้คู่เห็นภาพ", "🚫 Don't show your partner"),
  rule2: T("🗣 อธิบายรูปร่าง — ห้ามบอกว่าเหมือนอะไร", "🗣 Describe it — don't say what it looks like"),
  round: T(
    "รอบ A: คู่ห้ามพูด · รอบ B: คู่ถามได้ทุกอย่าง · แล้วคว่ำแผ่นนี้ไว้",
    "Round A: your partner may not speak. Round B: your partner may ask anything. Then turn the sheet over.",
  ),
};

/* รูป A–D — shape จากสไลด์ (พิกัด EMU เดิม) */
const PICKS = [
  {
    id: "A",
    img: "https://axaasphuaaadzjoffznj.supabase.co/storage/v1/object/public/images/Picture%20A%20.png",
    title: T("ภาพ A — ดูได้คนเดียว", "Picture A — for your eyes only"),
    shapes: [
      { t: "rect", x: 777240, y: 2618892, w: 6007607, h: 6007607 },
      { t: "ellipse", x: 3781044, y: 2618892, w: 3003803, h: 3003803 },
      { t: "ellipse", x: 5072679, y: 3910528, w: 420532, h: 420532 },
      { t: "triangle", x: 3781044, y: 5622696, w: 3003803, h: 3003803 },
      { t: "line", x: 3781044, y: 2618892, w: 0, h: 6007608 },
      { t: "line", x: 3781044, y: 5622696, w: 3003804, h: 0 },
      { t: "line", x: 777240, y: 2618892, w: 3003804, h: 6007608 },
      { t: "line", x: 777240, y: 2618892, w: 3003804, h: 6007608, flipH: true },
    ],
  },
  {
    id: "B",
    img: "https://axaasphuaaadzjoffznj.supabase.co/storage/v1/object/public/images/Picture%20B.png",
    title: T("ภาพ B — ดูได้คนเดียว", "Picture B — for your eyes only"),
    shapes: [
      { t: "rect", x: 1116099, y: 7318570, w: 1615117, h: 1615117 },
      { t: "rect", x: 2731217, y: 7318570, w: 1615117, h: 1615117 },
      { t: "rect", x: 4346335, y: 7318570, w: 1615117, h: 1615117 },
      { t: "rect", x: 2731217, y: 5703452, w: 1615117, h: 1615117 },
      { t: "rect", x: 4346335, y: 5703452, w: 1615117, h: 1615117 },
      { t: "rect", x: 4346335, y: 4088334, w: 1615117, h: 1615117 },
      { t: "rect", x: 5153894, y: 2311704, w: 1292094, h: 807558 },
      { t: "ellipse", x: 1277611, y: 6026475, w: 1292094, h: 1292094 },
      { t: "line", x: 1116099, y: 4088334, w: 4845354, h: 4845354, flipV: true },
      { t: "line", x: 5153894, y: 2311704, w: 0, h: 1776630, flipV: true },
    ],
  },
  {
    id: "C",
    img: "https://axaasphuaaadzjoffznj.supabase.co/storage/v1/object/public/images/Picture%20C.png",
    title: T("ภาพ C — ดูได้คนเดียว", "Picture C — for your eyes only"),
    shapes: [
      { t: "rect", x: 777240, y: 2795586, w: 1413554, h: 3533887 },
      { t: "diamond", x: 777240, y: 6329473, w: 1413554, h: 2120332 },
      { t: "ellipse", x: 5371293, y: 3148975, w: 1413554, h: 1413554 },
      { t: "rect", x: 3604349, y: 3855752, w: 706777, h: 706777 },
      { t: "merge", x: 3250960, y: 4562530, w: 1413554, h: 1130843 },
      { t: "line", x: 2190794, y: 4562530, w: 4594053, h: 0 },
      { t: "line", x: 1484017, y: 4562530, w: 5300830, h: 3887276, flipV: true },
    ],
  },
  {
    id: "D",
    img: "https://axaasphuaaadzjoffznj.supabase.co/storage/v1/object/public/images/Picture%20D.png",
    title: T("ภาพ D — ดูได้คนเดียว", "Picture D — for your eyes only"),
    shapes: [
      { t: "rect", x: 777240, y: 3926430, w: 4240664, h: 4240664 },
      { t: "ellipse", x: 777240, y: 3926430, w: 4240664, h: 4240664 },
      { t: "diamond", x: 777240, y: 3926430, w: 4240664, h: 4240664 },
      { t: "rect", x: 5936715, y: 5198629, w: 848132, h: 848132 },
      { t: "ellipse", x: 777240, y: 3078297, w: 848132, h: 848132 },
      { t: "ellipse", x: 4169771, y: 3078297, w: 848132, h: 848132 },
      { t: "line", x: 777240, y: 6046762, w: 6007607, h: 0 },
    ],
  },
];

const C = "#1C1D23";

function Shape({ s }) {
  const common = { fill: C, stroke: C, strokeWidth: 18000 };
  if (s.t === "rect") return <rect x={s.x} y={s.y} width={s.w} height={s.h} {...common} />;
  if (s.t === "ellipse") return <ellipse cx={s.x + s.w / 2} cy={s.y + s.h / 2} rx={s.w / 2} ry={s.h / 2} {...common} />;
  if (s.t === "triangle")
    return <polygon points={`${s.x + s.w / 2},${s.y} ${s.x},${s.y + s.h} ${s.x + s.w},${s.y + s.h}`} {...common} />;
  if (s.t === "diamond")
    return <polygon points={`${s.x + s.w / 2},${s.y} ${s.x + s.w},${s.y + s.h / 2} ${s.x + s.w / 2},${s.y + s.h} ${s.x},${s.y + s.h / 2}`} {...common} />;
  if (s.t === "merge")
    return <polygon points={`${s.x},${s.y} ${s.x + s.w},${s.y} ${s.x + s.w},${s.y + s.h * 0.55} ${s.x + s.w / 2},${s.y + s.h} ${s.x},${s.y + s.h * 0.55}`} {...common} />;
  if (s.t === "line") {
    const x1 = s.flipH ? s.x + s.w : s.x;
    const y1 = s.flipV ? s.y + s.h : s.y;
    const x2 = s.flipH ? s.x : s.x + s.w;
    const y2 = s.flipV ? s.y : s.y + s.h;
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C} strokeWidth={30000} />;
  }
  return null;
}

const CSS = `
@import url("${RR_FONTS_HREF}");
${RR_THEME_ROOT}
.a2{font-family:${RR_PROMPT_STACK};color:var(--ink);background:var(--bg);min-height:100vh;padding:28px 18px 60px}
.a2-wrap{max-width:1080px;margin:0 auto}
.a2bar{display:flex;flex-direction:column;align-items:stretch;gap:14px;margin:0 0 18px;padding:16px 18px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 4px 18px #1a2b500c}
.a2bar-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%}
.a2bar-meta{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%;padding-top:12px;border-top:1px solid var(--line)}
.a2bar .langbar{display:flex;gap:4px;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:4px;flex-shrink:0}
.a2bar .langbar button{border:0;background:transparent;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;color:var(--muted);cursor:pointer;font-family:var(--mono)}
.a2bar .langbar button.on{background:var(--brand);color:#fff}
.a2act{font-family:var(--mono);font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:var(--green);border-radius:99px;padding:6px 12px;line-height:1.2}
.a2title{margin:0;font-size:clamp(17px,4vw,22px);font-family:var(--mono);font-weight:800;line-height:1.35;color:var(--ink)}
.a2sub{margin:0 0 20px;color:var(--muted);font-size:14px;line-height:1.7}
.a2grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.a2pager{display:flex;justify-content:center;gap:8px;margin:0 0 16px;flex-wrap:wrap}
.a2dot{width:38px;height:38px;border-radius:50%;border:2px solid var(--line);background:var(--card);color:var(--muted);font-family:var(--mono);font-weight:900;font-size:14px;cursor:pointer;transition:.15s}
.a2dot:hover{border-color:var(--brand)}
.a2dot.on{background:var(--brand);border-color:var(--brand);color:#fff;box-shadow:0 4px 14px #3355d640}
.a2nav{display:flex;align-items:center;justify-content:center;gap:16px;margin:16px 0 0;flex-wrap:wrap}
.a2prev,.a2next{border:1px solid var(--line);background:var(--card);color:var(--brand);border-radius:99px;padding:9px 18px;font-size:13px;font-weight:800;font-family:var(--mono);cursor:pointer}
.a2prev:hover:not(:disabled),.a2next:hover:not(:disabled){background:var(--soft-blue)}
.a2prev:disabled,.a2next:disabled{opacity:.4;cursor:not-allowed}
.a2count{font-family:var(--mono);font-size:13px;font-weight:800;color:var(--muted)}
.a2card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 4px 18px #1a2b500d}
.a2card-head{background:#1C1D23;color:#F7D648;padding:12px 16px;font-family:var(--mono);font-size:13px;font-weight:800;letter-spacing:.04em}
.a2card-head small{display:block;color:#BFBFBF;font-size:11px;font-weight:500;margin-top:3px}
.a2rules{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px}
.a2rule{border:1px solid var(--line);border-radius:10px;padding:9px 11px;font-size:11px;font-weight:800;color:var(--ink);background:var(--soft-blue)}
.a2rule span{display:block;font-weight:500;color:var(--muted);font-size:10px;margin-top:3px}
.a2round{margin:0 14px 12px;font-size:11px;color:var(--muted);line-height:1.6;border-top:1px solid var(--line);padding-top:10px}
.a2round b{color:var(--brand)}
.a2face{position:relative;margin:0 auto 14px;width:calc(100% - 28px);max-width:340px;border:1px solid #9A9A9A;border-radius:10px;background:#fff;display:block;overflow:hidden;cursor:pointer}
.a2face img{width:100%;height:auto;display:block;background:#fff}
.a2cover{position:absolute;inset:0;background:#1C1D23;color:#F7D648;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px;cursor:pointer}
.a2cover .big{font-family:var(--mono);font-size:28px;font-weight:900;letter-spacing:.1em}
.a2cover .small{font-size:12px;color:#BFBFBF;line-height:1.6}
.a2cover:hover{background:#262833}
.a2foot{margin-top:20px;font-size:10px;color:var(--muted);font-family:var(--mono);text-align:center}
.a2home{display:flex;align-items:center}
.homebtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:2px solid var(--brand);background:var(--brand);color:#fff;border-radius:12px;padding:10px 18px;font-size:13px;font-weight:800;font-family:var(--mono);letter-spacing:.02em;cursor:pointer;box-shadow:0 4px 16px #3355d64a;transition:transform .16s,box-shadow .16s,background .16s;flex-shrink:0}
.homebtn:hover{background:#2a48c4;border-color:#2a48c4;transform:translateY(-1px);box-shadow:0 8px 22px #3355d65c}
.homebtn:active{transform:translateY(0);box-shadow:0 3px 10px #3355d642}
@media(max-width:640px){
  .a2{padding:12px 10px 30px}
  .a2bar{margin-bottom:12px;padding:12px 14px;gap:12px}
  .a2bar-meta{padding-top:10px;gap:6px}
  .a2title{font-size:16px}
  .a2bar .homebtn{padding:9px 14px;font-size:12px}
  .a2sub{margin-bottom:14px;font-size:12px;line-height:1.55}
  .a2card{padding:0}
  .a2card-head{padding:9px 12px;font-size:12px}
  .a2rules{grid-template-columns:1fr 1fr;gap:6px;padding:8px 10px}
  .a2rule{font-size:10px;padding:6px 8px}
  .a2rule span{font-size:9px;margin-top:2px}
  .a2round{margin:0 10px 8px;font-size:10px;line-height:1.45;padding-top:6px}
  .a2face{max-width:min(88vw,300px);width:calc(100% - 20px);margin-bottom:10px}
  .a2cover .big{font-size:22px}
  .a2cover .small{font-size:10px}
  .a2pager{margin-bottom:10px}
  .a2dot{width:32px;height:32px;font-size:12px}
  .a2nav{margin-top:10px}
  .a2prev,.a2next{padding:7px 12px;font-size:11px}
  .a2foot{margin-top:14px}
}
`;

function Activity2({ lang, onLang, onHome }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  usePromptFonts();

  return (
    <div className="a2">
      <style>{CSS}</style>
      <div className="a2-wrap">
        <div className="a2bar">
          <div className="a2bar-row">
            <button type="button" className="homebtn" onClick={onHome}>
              {lang === "th" ? "← หน้าแรก" : "← Home"}
            </button>
            <div className="langbar" role="group" aria-label="Language">
              <button type="button" className={lang === "th" ? "on" : ""} onClick={() => onLang("th")}>ไทย</button>
              <button type="button" className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>EN</button>
            </div>
          </div>
          <div className="a2bar-meta">
            <span className="a2act">{lang === "th" ? "กิจกรรมที่ 2" : "Activity 2"}</span>
            <h1 className="a2title">{lang === "th" ? "วาดตามคำบรรยาย · การ์ด A–D" : "Back-to-back drawing · Cards A–D"}</h1>
          </div>
        </div>

        <p className="a2sub">
          {lang === "th"
            ? "แจกการ์ดโดยคว่ำหน้าลง ให้คู่หันหลังให้กัน ฝ่ายหนึ่งดูภาพแล้วอธิบายรูปร่างโดยไม่บอกว่ามันคืออะไร อีกฝ่ายวาดตามที่ได้ยิน รอบ A คู่ห้ามพูด รอบ B คู่ถามได้ทุกอย่าง แล้วคว่ำแผ่นนี้ไว้"
            : "Hand the cards out face down. Sit back to back. One partner sees the picture and describes its shape without saying what it looks like; the other draws. Round A: partner may not speak. Round B: partner may ask anything. Then turn the sheet over."}
        </p>

        <div className="a2pager">
          {PICKS.map((p, i) => (
            <button
              key={p.id}
              className={`a2dot${i === index ? " on" : ""}`}
              onClick={() => { setIndex(i); setRevealed(false); }}
              aria-label={`Picture ${p.id}`}
            >
              {p.id}
            </button>
          ))}
        </div>

        {(() => {
          const p = PICKS[index];
          return (
            <div className="a2card" key={p.id}>
              <div className="a2card-head">{L(p.title, lang)}</div>
              <div className="a2rules">
                <div className="a2rule">{L(CARD_TEXT.rule1, lang)}</div>
                <div className="a2rule">{L(CARD_TEXT.rule2, lang)}</div>
              </div>
              <div className="a2round"><b>{lang === "th" ? "รอบ A / B:" : "Round A / B:"}</b> {L(CARD_TEXT.round, lang)}</div>
              <div className="a2face" onClick={() => setRevealed((v) => !v)}>
                <img src={p.img} alt={`Picture ${p.id}`} />
                {!revealed && (
                  <div className="a2cover">
                    <div className="big">{lang === "th" ? "คว่ำอยู่" : "FACE DOWN"}</div>
                    <div className="small">{lang === "th" ? "กดเพื่อเปิดดูภาพ (ดูได้คนเดียว ห้ามให้คู่เห็น)" : "Tap to reveal — for your eyes only. Don't show your partner."}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        <div className="a2nav">
          <button className="a2prev" disabled={index === 0} onClick={() => { setIndex(index - 1); setRevealed(false); }}>
            {lang === "th" ? "← รูปก่อนหน้า" : "← Previous"}
          </button>
          <span className="a2count">{index + 1} / {PICKS.length}</span>
          <button className="a2next" disabled={index === PICKS.length - 1} onClick={() => { setIndex(index + 1); setRevealed(false); }}>
            {lang === "th" ? "รูปถัดไป →" : "Next →"}
          </button>
        </div>

        <div className="a2foot">{FOOTER}</div>
      </div>
    </div>
  );
}
  return Activity2;
}
export const Activity2 = makeActivity2();

/* ================================================================== *
 * ANSWERS — เฉลย activitiesที่ 1 (เดิม Answers.jsx)
 * ================================================================== */
function makeAnswers() {
/* ------------------------------------------------------------------ *
 * Answers.jsx
 * เนื้อหาเฉลยทั้งหมดจาก "★ 4 · Model answers, EN front TH back (18 pp).pptx"
 * ครบทุกตัวอักษร 18 สไลด์ (EN สไลด์คี่ / TH สไลด์คู่)
 * ------------------------------------------------------------------ */

const b = (en, th) => ({ en, th });
const L = (v, lang) => (Array.isArray(v) ? v : v?.[lang] ?? v?.en ?? "");

/* ---------- กลุ่ม A: เมื่ออีกฝ่ายค้านแรง ๆ (ข้อ 1–10) ---------- */
const PUSHBACK = [
  {
    n: 1,
    role: b("Production Manager · Factory", "ผู้จัดการฝ่ายผลิต · โรงงาน"),
    hear: b("Fourteen checks a shift already. Output down 4%. The director asks about output every morning.", "เช็กอยู่แล้วกะละ 14 รายการ ยอดตก 4% ผู้อำนวยการถามเรื่องยอดทุกเช้า"),
    see: b("Tired and under pressure; feels Quality adds work and never sees his side. Protects: output, and his name with the director.", "เหนื่อยและถูกกดดัน รู้สึกว่า Quality เพิ่มงานโดยไม่เห็นมุมของเขา ปกป้อง: ยอดผลิต และภาพของตัวเองต่อผู้อำนวยการ"),
    heard: b("Fourteen checks and output down four per cent — that's a lot to carry, and I've just added to it.", "เช็กกะละ 14 รายการ แถมยอดตก 4% เป็นภาระที่หนักมาก แล้วเรายังมาเพิ่มให้อีก"),
    check: b("So the real worry is anything that takes time from the line while the director is watching output — have I got that right?", "แปลว่าสิ่งที่ห่วงจริง ๆ คืออะไรก็ตามที่กินเวลาของไลน์ ในช่วงที่ผู้อำนวยการจับตาดูยอดอยู่ เข้าใจถูกไหม"),
    ask: b("Which of the fourteen checks gives you the least value? Walk me through a shift — where does the time go?", "ใน 14 รายการนั้น อันไหนที่ได้ประโยชน์น้อยที่สุด ช่วยเล่าให้ฟังหน่อยว่าในหนึ่งกะ เวลาหมดไปกับอะไรบ้าง"),
  },
  {
    n: 2,
    role: b("Night-shift Supervisor · Factory", "หัวหน้ากะดึก · โรงงาน"),
    hear: b("Two operators off sick, the gauge down at 3 a.m. Quality was not there. Only three people to run the procedure.", "คนป่วย 2 คน เกจเสียตอนตีสาม Quality ไม่ได้อยู่ด้วย มีคนแค่ 3 คนทำตามขั้นตอน"),
    see: b("Angry and judged — blamed for a night nobody saw. Protects: his crew and his name.", "โกรธ และรู้สึกถูกตัดสิน ถูกโทษเรื่องคืนที่ไม่มีใครเห็น ปกป้อง: ลูกทีมและชื่อเสียงของตัวเอง"),
    heard: b("You're right — I wasn't there at three, and two people down with a broken gauge is a hard night.", "จริงอย่างที่ว่า ตอนตีสามเราไม่ได้อยู่ และคนขาด 2 คนกับเกจเสีย เป็นคืนที่หนักมาก"),
    check: b("So the procedure assumes a full crew and a working gauge — and last night you had neither. Is that it?", "แปลว่าขั้นตอนนี้เขียนไว้สำหรับคนครบและเกจใช้ได้ แต่เมื่อคืนไม่มีทั้งสองอย่าง ใช่ไหม"),
    ask: b("What should the procedure look like on a night with three people? Could I come in for part of a night shift and see it?", "ถ้าคืนไหนมีคนแค่ 3 คน ขั้นตอนควรเป็นแบบไหน ขอมาอยู่ช่วงกะดึกสักคืนเพื่อดูของจริงได้ไหม"),
  },
  {
    n: 3,
    role: b("Key Account Manager · Head Office Sales", "ผู้จัดการลูกค้าองค์กร · ฝ่ายขาย สำนักงานใหญ่"),
    hear: b("Biggest fleet customer. Three weeks of waiting. One more day and they may switch. Target and bonus at risk.", "ลูกค้า fleet รายใหญ่ที่สุด รอมา 3 สัปดาห์ อีกวันเดียวอาจเปลี่ยนเจ้า เป้าและโบนัสมีความเสี่ยง"),
    see: b("Scared — and pushing hard because of it. Protects: the customer, his target and his team.", "กลัว และเพราะกลัวจึงกดดันหนัก ปกป้อง: ลูกค้า เป้า และทีมของเขา"),
    heard: b("Three weeks is a long wait for your biggest customer, and I can hear how much is riding on this for you and your team.", "3 สัปดาห์เป็นเวลาที่นานมากสำหรับลูกค้ารายใหญ่ที่สุด และเข้าใจว่าเรื่องนี้มีผลกับคุณและทีมมาก"),
    check: b("So what you need is to keep the customer — not necessarily every tyre released today. Is that right?", "แปลว่าสิ่งที่ต้องการจริง ๆ คือรักษาลูกค้าไว้ ไม่จำเป็นต้องปล่อยยางทุกเส้นวันนี้ ใช่ไหม"),
    ask: b("What exactly did the customer ask for, and by when? If part of the order could go today, would that hold them?", "ลูกค้าขออะไร และต้องการภายในเมื่อไร ถ้าส่งบางส่วนได้วันนี้ จะพอรักษาลูกค้าไว้ได้ไหม"),
  },
  {
    n: 4,
    role: b("Purchasing Manager · Head Office", "ผู้จัดการฝ่ายจัดซื้อ · สำนักงานใหญ่"),
    hear: b("Six months of negotiation. Cheapest in the region. Finance will question cost. He sees it as one bad batch.", "เจรจามา 6 เดือน ถูกที่สุดในภูมิภาค การเงินจะถามเรื่องต้นทุน เขามองว่าเป็นแค่ล็อตเดียว"),
    see: b("Defensive — his work and judgement are being questioned. Protects: the deal, and his credibility with Finance.", "ตั้งการ์ด เพราะผลงานและการตัดสินใจของเขากำลังถูกตั้งคำถาม ปกป้อง: ดีลนี้ และความน่าเชื่อถือต่อฝ่ายการเงิน"),
    heard: b("Six months to land the best price in the region is real work — I don't want to undo that.", "เจรจา 6 เดือนจนได้ราคาดีที่สุดในภูมิภาคเป็นงานที่หนักจริง ๆ เราไม่ได้อยากทำให้เสียของ"),
    check: b("So you'd like to keep the supplier and deal with this batch on its own — not reopen the whole contract. Have I got that?", "แปลว่าอยากเก็บซัพพลายเออร์ไว้ แล้วจัดการล็อตนี้แยกเป็นเรื่องเดียว ไม่ต้องเปิดสัญญาใหม่ทั้งหมด เข้าใจถูกไหม"),
    ask: b("What does the contract say about a batch that fails? Would they accept a joint check on the next two deliveries?", "ในสัญญาเขียนไว้ยังไงถ้าล็อตไม่ผ่าน และถ้าขอตรวจร่วมกันใน 2 ล็อตถัดไป ซัพพลายเออร์น่าจะยอมไหม"),
  },
  {
    n: 5,
    role: b("Maintenance Lead · Factory", "หัวหน้าซ่อมบำรุง · โรงงาน"),
    hear: b("A year of asking for a new sensor. No budget approved. He links the drift to the sensor.", "ขอเปลี่ยนเซ็นเซอร์มาเป็นปี ไม่มีใครอนุมัติงบ เขาเชื่อว่าค่าหลุดมาจากเซ็นเซอร์"),
    see: b("Frustrated and unheard — blamed for something he warned about. Protects: his team's name.", "หงุดหงิด และรู้สึกไม่มีใครฟัง ถูกโทษในเรื่องที่ตัวเองเตือนไว้แล้ว ปกป้อง: ชื่อเสียงของทีม"),
    heard: b("You warned us a year ago and nothing happened. I'd be frustrated too.", "คุณเตือนไว้ตั้งแต่ปีที่แล้ว แต่ไม่มีอะไรเกิดขึ้น ถ้าเป็นเราก็คงหงุดหงิดเหมือนกัน"),
    check: b("So you think the drift comes from the sensor, and the fix is the budget — not your team. Is that right?", "แปลว่าคุณคิดว่าค่าหลุดมาจากเซ็นเซอร์ และทางแก้คืองบประมาณ ไม่ใช่ที่ทีมคุณ ใช่ไหม"),
    ask: b("Do you still have the data from when you raised it? If we put your data and our drift data together, would you take it to the budget meeting with me?", "ยังมีข้อมูลตอนที่แจ้งไว้ไหม ถ้าเอาข้อมูลของคุณกับข้อมูลค่าหลุดของเรารวมกัน จะไปเสนอในที่ประชุมงบด้วยกันไหม"),
  },
  {
    n: 6,
    role: b("Warehouse Supervisor · Logistics", "หัวหน้าคลังสินค้า · โลจิสติกส์"),
    hear: b("No space. 400 tyres to separate. Overtime all week. Never asked how the warehouse works.", "ไม่มีที่ ยาง 400 เส้นต้องแยก ทำ OT ทั้งสัปดาห์ ไม่เคยถูกถามว่าคลังทำงานยังไง"),
    see: b("Overloaded and unheard. Protects: his team's time — and he wants to be asked, not told.", "งานล้นมือ และรู้สึกไม่มีใครฟัง ปกป้อง: เวลาของทีม และอยากได้รับการถาม ไม่ใช่ถูกสั่ง"),
    heard: b("A full warehouse, a week of overtime — and here's Quality with another rule. It's fair to be annoyed.", "คลังเต็ม ทำ OT มาทั้งสัปดาห์ แล้ว Quality ยังมีกฎเพิ่มมาอีก หงุดหงิดก็สมเหตุสมผล"),
    check: b("So the problem isn't the quarantine itself — it's where, and who does the moving. Is that it?", "แปลว่าปัญหาไม่ใช่การกักของ แต่อยู่ที่จะเาไว้ตรงไหน และใครเป็นคนขนย้าย ใช่ไหม"),
    ask: b("You know the floor best — if you had to, where would you put them? What help would make it possible?", "คุณรู้จักพื้นที่ดีที่สุด ถ้าต้องหาที่จริง ๆ จะวางไว้ตรงไหน และต้องมีอะไรช่วยถึงจะทำได้"),
  },
  {
    n: 7,
    role: b("Senior Process Engineer · Factory", "วิศวกรกระบวนการอาวุโส · โรงงาน"),
    hear: b("Twelve years of experience. One week of data. He says the variation is normal for the compound.", "ประสบการณ์ 12 ปี ข้อมูลแค่สัปดาห์เดียว เขาบอกว่าความแปรปรวนนี้ปกติสำหรับคอมปาวด์"),
    see: b("Proud, a little insulted — his expertise questioned by someone less senior. Protects: his standing as the expert.", "ภูมิใจในงาน และรู้สึกถูกบลหลู่เล็กน้อย เพราะคนที่อาวุโสน้อยกว่ามาตั้งคำถาม ปกป้อง: สถานะผู้เชี่ยวชาญ"),
    heard: b("Twelve years on this process — you know it far better than I do, and one week of data is thin. Fair point.", "12 ปีกับกระบวนการนี้ คุณรู้จักมันดีกว่าเรามาก และข้อมูลสัปดาห์เดียวก็ยังน้อยจริง ยอมรับ"),
    check: b("So for you this is normal variation for the compound, not a process problem — is that right?", "แปลว่าในมุมคุณ นี่คือความแปรปรวนปกติของคอมปาวด์ ไม่ใช่ปัญหาของกระบวนการ ใช่ไหม"),
    ask: b("What would you expect to see if it were a real problem? How much data would convince you, either way?", "ถ้าเป็นปัญหาจริง คุณคาดว่าจะเห็นอะไร และต้องมีข้อมูลแค่ไหนถึงจะพอตัดสินได้ ไม่ว่าทางไหน"),
  },
  {
    n: 8,
    role: b("Launch Manager · Head Office Marketing", "ผู้จัดการเปิดตัวสินค้า · ฝ่ายการตลาด สำนักงานใหญ่"),
    hear: b("Date announced to dealers. CEO signed off. Two more weeks of testing. He won't take it to the board.", "แจ้งวันกับดีลเลอร์แล้ว CEO อนุมัติแล้ว ต้องทดสอบเพิ่ม 2 สัปดาห์ เขาไม่ยอมไปบอกบอร์ด"),
    see: b("Cornered and embarrassed — a public promise is at risk. Protects: his word to the dealers, and his face with the board.", "จนมุมและเสียหน้า เพราะคำสัญญาที่ประกาศไปแล้วกำลังเสี่ยง ปกป้อง: คำพูดที่ให้ดีลเลอร์ไว้ และหน้าตาต่อบอร์ด"),
    heard: b("A date the dealers and the CEO already have is very hard to move. I understand this is the last news you need.", "วันที่ดีลเลอร์กับ CEO รู้แล้วเป็นเรื่องที่เลื่อนยากมาก เข้าใจว่าข่าวนี้เป็นสิ่งสุดท้ายที่คุณอยากได้ยิน"),
    check: b("So the date matters most — and you don't want to be the one going back to the board. Is that right?", "แปลว่าวันเปิดตัวสำคัญที่สุด และคุณไม่อยากเป็นคนกลับไปบอกบอร์ด ใช่ไหม"),
    ask: b("Which part of the launch is fixed and which could move — every size, or the main sizes first? And if this goes to the board, what would help you most?", "ส่วนไหนของการเปิดตัวที่ขยับไม่ได้ และส่วนไหนพอขยับได้ ต้องครบทุกขนาด หรือเปิดขนาดหลักก่อนได้ และถ้าเรื่องนี้ต้องไปถึงบอร์ด อะไรจะช่วยคุณได้มากที่สุด"),
  },
  {
    n: 9,
    role: b("Line Manager · Factory, about training", "ผู้จัดการไลน์ · โรงงาน (เรื่องการอบรม)"),
    hear: b("Four hours off the line. Peak month. The last training changed nothing. He wants proof first.", "ออกจากไลน์ 4 ชั่วโมง เป็นเดือน peak อบรมครั้งก่อนไม่มีอะไรเปลี่ยน เขาอยากเห็นผลก่อน"),
    see: b("Sceptical — burned before. Protects: output in peak month, and his people's time.", "ไม่เชื่อ เพราะเคยเสียเวลาไปแล้ว ปกป้อง: ยอดผลิตในเดือน peak และเวลาของคนในทีม"),
    heard: b("Four hours in peak month is a lot to give — especially when the last training didn't change anything.", "4 ชั่วโมงในเดือน peak เป็นการเสียสละที่มาก โดยเฉพาะเมื่ออบรมครั้งก่อนไม่ได้เปลี่ยนอะไรเลย"),
    check: b("So it isn't training you're against — it's losing four hours to something that hasn't worked before. Is that right?", "แปลว่าคุณไม่ได้ต่อต้านการอบรม แต่ไม่อยากเสีย 4 ชั่วโมงไปกับสิ่งที่เคยไม่ได้ผล ใช่ไหม"),
    ask: b("What went wrong with the last one? If we tried something short first, what would you need to see to believe it's worth it?", "ครั้งก่อนพลาดตรงไหน และถ้าลองแบบสั้น ๆ ก่อน คุณอยากเห็นอะไร ถึงจะเชื่อว่าคุ้ม"),
  },
  {
    n: 10,
    role: b("Plant Director · Senior", "ผู้อำนวยการโรงงาน · ผู้บริหารระดับสูง"),
    hear: b("He read it. He wants the cost of fixing, not just the problem. Two minutes.", "เขาอ่านแล้ว อยากรู้ต้นทุนของการแก้ ไม่ใช่แค่ปัญหา มีเวลา 2 นาที"),
    see: b("Impatient, not hostile. Protects: his time — he wants something he can decide on. Calm does not mean slow: keep it short.", "ใจร้อน แต่ไม่ได้ต่อต้าน ปกป้อง: เวลาของเขา อยากได้เรื่องที่ตัดสินใจได้ ใจเย็นไม่ได้แปลว่าช้า พูดให้สั้น"),
    heard: b("Understood — you want the cost and the decision, not another list of problems.", "เข้าใจ ท่านอยากได้ต้นทุนกับเรื่องที่ต้องตัดสินใจ ไม่ใช่รายการปัญหาอีกชุด"),
    check: b("So in two minutes: what it costs, what it saves, and what you need to decide — is that what you'd like?", "แปลว่าใน 2 นาทีนี้ ท่านอยากรู้ว่าต้องใช้เงินเท่าไร ประหยัดได้เท่าไร และต้องตัดสินใจเรื่องอะไร ใช่ไหม"),
    ask: b("Before I start — which number matters most to you this quarter: scrap, cost or delivery?", "ก่อนเริ่ม ขอถามสั้น ๆ ไตรมาสนี้ตัวเลขไหนสำคัญกับท่านที่สุด ของเสีย ต้นทุน หรือการส่งมอบ"),
  },
];

/* ---------- กลุ่ม B: สิ่งที่คิดในใจ — กับสิ่งที่พูดออกไป (ข้อ 1–10) ---------- */
const SAY = [
  {
    n: 1,
    head: b("You only care about quality when the customer complains.", "พวกคุณสนใจคุณภาพก็ต่อเมื่อลูกค้าบ่นเท่านั้นแหละ"),
    say: b("I know the shift is busy. It's the drift on Line 2 — five minutes now saves us both a complaint later. Is now or 10:30 better?", "รู้ว่ากะนี้ยุ่งมาก เป็นเรื่องความกว้างที่หลุดบนไลน์ 2 ขอเวลาตอนนี้ 5 นาที จะได้ไม่โดนลูกค้าร้องเรียนทั้งคู่ สะดวกตอนนี้หรือ 10:30"),
    why: b("Their pressure first · why it matters to both · a choice", "พูดถึงแรงกดดันของเขาก่อน · สำคัญกับทั้งคู่ · ให้เขาเลือก"),
  },
  {
    n: 2,
    head: b("How many times do I have to tell you the same thing?", "ต้องบอกกี่รอบถึงจะเข้าใจ"),
    say: b("This is the third time we've seen this one, so I don't think the fix we agreed is working. Can we look at why — together?", "เรื่องนี้กลับมาเป็นครั้งที่ 3 แล้ว แปลว่าวิธีแก้ที่เราตกลงกันไว้อาจยังไม่ได้ผล มาดูด้วยกันได้ไหมว่าเพราะอะไร"),
    why: b("Blames the fix, not the person", "โทษวิธีแก้ ไม่ใช่โทษคน"),
  },
  {
    n: 3,
    head: b("If you'd just followed the procedure, we wouldn't be in this mess.", "ถ้าทำตามขั้นตอนตั้งแต่แรก ก็ไม่ต้องมาวุ่นวายแบบนี้หรอก"),
    say: b("Step 4 was skipped on Tuesday night. I'd like to understand what made it hard — time, the tool, or something else?", "คืนวันอังคารขั้นตอนที่ 4 ถูกข้ามไป อยากเข้าใจว่าอะไรทำให้ทำได้ยาก เป็นเรื่องเวลา เครื่องมือ หรือมีอย่างอื่น"),
    why: b("A fact, then a real question", "บอกข้อเท็จจริง แล้วถามจริง"),
  },
  {
    n: 4,
    head: b("It's not my job to fix your process.", "ไม่ใช่หน้าที่ฉันที่ต้องมาแก้กระบวนการของคุณ"),
    say: b("I can help find the cause and bring the data. The change has to sit with your team so it lasts. Can we agree who does which part?", "เราช่วยหาสาเหตุและเตรียมข้อมูลให้ได้ แต่การแก้ต้องอยู่ที่ทีมคุณถึงจะอยู่ได้นาน มาตกลงกันไหมว่าใครทำส่วนไหน"),
    why: b("Offers help, keeps the line clear", "เสนอช่วย แต่แบ่งหน้าที่ชัด"),
  },
  {
    n: 5,
    head: b("Fine. I'll go to your boss and see how you like that.", "ได้ งั้นเดี๋ยวไปฟ้องหัวหน้าคุณเลย จะได้รู้สึกบ้าง"),
    say: b("I sent two emails about the hold — I think they got lost in a busy week. Can we take ten minutes today? If we can't solve it between us, I'd rather we go to your manager together.", "ส่งอีเมลเรื่องกักสินค้าไป 2 ฉบับ คิดว่าคงหลุดไปเพราะสัปดาห์นี้งานเยอะ วันนี้ขอเวลา 10 นาทีได้ไหม ถ้าเราสองคนแก้ไม่ได้ ก็อยากไปคุยกับหัวหน้าคุณพร้อมกันมากกว่า"),
    why: b("Gives them a way to save face · escalates together, not behind them", "ให้เขามีทางไม่เสียหน้า · ถ้าต้องยกระดับ ก็ไปด้วยกัน ไม่ใช่ลับหลัง"),
  },
  {
    n: 6,
    head: b("You're only saying no because it's more work for you.", "ที่ปฏิเสธก็แค่เพราะไม่อยากทำงานเพิ่มล่ะสิ"),
    say: b("Help me understand what makes it not possible right now — people, time, or something I can't see?", "ช่วยเล่าให้ฟังหน่อยว่าตอนนี้อะไรที่ทำให้ไม่ได้ เป็นเรื่องคน เวลา หรือมีอะไรที่เรายังมองไม่เห็น"),
    why: b("Asks instead of guessing their reason", "ถาม แทนการเดาเหตุผลของเขา"),
  },
  {
    n: 7,
    head: b("Don't blame Quality — your line made the defects, not us.", "อย่ามาโทษ Quality ไลน์คุณเป็นคนทำของเสีย ไม่ใช่เรา"),
    say: b("That number looks bad for both of us. Let's go through the 96 tyres together and find where it started.", "ตัวเลขนี้ไม่ดีกับเราทั้งคู่ มาไล่ดูยาง 96 เส้นนี้ด้วยกัน แล้วหาว่าปัญหาเริ่มที่ตรงไหน"),
    why: b("Same side of the table", "อยู่ฝั่งเดียวกัน"),
  },
  {
    n: 8,
    head: b("You don't understand anything about quality.", "คุณไม่เข้าใจเรื่องคุณภาพเลยสักนิด"),
    say: b("You know this process far better than I do. Here's what the chart shows — what am I missing?", "คุณรู้จักกระบวนการนี้ดีกว่าเรามาก กราฟนี้แสดงแบบนี้ เราพลาดอะไรไปหรือเปล่า"),
    why: b("Respects their expertise · keeps the data on the table", "ให้เกียรติความเชี่ยวชาญ · แต่ยังวางข้อมูลไว้บนโต๊ะ"),
  },
  {
    n: 9,
    head: b("Why do you always wait until the last minute and make it my problem?", "ทำไมชอบรอจนนาทีสุดท้าย แล้วโยนมาเป็นปัญหาของเรา"),
    say: b("I want this customer to get their tyres too. Releasing without the check is a risk I can't take alone. What can we do in the next two hours — and next time, could you warn me a day earlier?", "เราก็อยากให้ลูกค้าได้ของเหมือนกัน แต่ปล่อยโดยไม่ตรวจเป็นความเสี่ยงที่รับคนเดียวไม่ได้ ใน 2 ชั่วโมงนี้เราทำอะไรได้บ้าง และครั้งหน้าช่วยบอกล่วงหน้าสัก 1 วันได้ไหม"),
    why: b("Shared goal · a clear limit · a request for next time", "เป้าหมายร่วม · ขอบเขตชัด · ขอสำหรับครั้งหน้า"),
  },
  {
    n: 10,
    head: b("Who do you think you're talking to? I'm not taking this.", "คิดว่ากำลังพูดกับใครอยู่ ไม่ยอมหรอกนะ"),
    say: b("I can see this is frustrating. Can we step into the office for five minutes and talk it through properly?", "เห็นว่าเรื่องนี้ทำให้คุณหงุดหงิดมาก ขอเข้าไปคุยกันในห้อง 5 นาทีได้ไหม จะได้คุยกันให้เรียบร้อย"),
    why: b("Names the feeling · takes it out of public", "พูดถึงความรู้สึก · พาออกจากหน้าคนอื่น"),
  },
];

/* ---------- กลุ่ม C: Model answers 4 รอบ ---------- */
const ROUND_ANSWERS = [
  {
    code: "F1 · Round 1",
    title: b("The first-piece check", "การวัดชิ้นแรกตอนเริ่มเดินไลน์"),
    hidden: b(
      "The width gauge on Line 2 is slow to zero after warm-up: six to seven minutes, not four. Operators skip the check because it holds up output. You asked Maintenance to fix it in August.",
      "เกจวัดความกว้างที่ไลน์ 2 ตั้งศูนย์ช้าหลังวอร์มเครื่อง ใช้ 6–7 นาที ไม่ใช่ 4 นาที พนักงานเลยข้ามการวัด เพราะทำให้ยอดผลิตช้า คุณแจ้งฝ่ายซ่อมบำรุงไปแล้วตั้งแต่สิงหาคม"
    ),
    them: b(
      "Three operators short of fourteen and 4% behind target; start-up is his most hectic half hour. Last week he was shown in red on a slide in front of his manager — nobody asked him first. He values being asked, and practical help.",
      "ขาดคน 3 จาก 14 คน ช้ากว่าเป้า 4% ช่วงเริ่มเดินไลน์คือครึ่งชั่วโมงที่วุ่นที่สุด สัปดาห์ที่แล้วถูกขึ้นตัวแดงบนสไลด์ต่อหน้าหัวหน้า โดยไม่มีใครถามเขาก่อน สิ่งที่เขาให้ค่าคือการถูกถามก่อน และความช่วยเหลือที่ใช้ได้จริง"
    ),
    start: b(
      "“Arun, before I ask anything — what does start-up on Line 2 look like for your crew right now?”\n“What gets in the way of the width check at start-up?”\n“What would make it easier for your crew to run it?”",
      "“คุณอรุณ ก่อนผมจะขออะไร ตอนนี้ช่วงเริ่มเดินไลน์ 2 ทีมคุณเป็นยังไงบ้างครับ”\n“ช่วงเริ่มเดินไลน์ อะไรทำให้วัดความกว้างได้ยาก”\n“ถ้าจะให้ทีมคุณวัดได้ง่ายขึ้น ต้องมีอะไรบ้าง”"
    ),
    need: b("The four-minute width check at every start-up and after every compound change, from Monday.", "วัดความกว้าง 4 นาที ทุกครั้งที่เริ่มเดินไลน์และทุกครั้งที่เปลี่ยนคอมปาวด์ เริ่มวันจันทร์"),
    smaller: b("A two-week trial on Line 2 only.", "ลองก่อน 2 สัปดาห์ เฉพาะไลน์ 2"),
    first: b("We run it together at Monday's 22:00 start-up.", "ทำด้วยกันตอนเริ่มเดินไลน์ 22:00 น. วันจันทร์"),
    give: b("I chase Maintenance on the gauge, bring a pre-filled tablet form, and credit the night shift in the review.", "ตามฝ่ายซ่อมบำรุงเรื่องเกจให้ เตรียมแบบฟอร์มในแท็บเล็ตที่กรอกไว้แล้ว และให้เครดิตกะดึกในที่ประชุม"),
    push: b(
      "“We don't have time at start-up.” → “Tell me more — what takes the time?” (the slow gauge comes out) → “If the gauge were ready in four minutes, would the check fit?”",
      "“ตอนเริ่มเดินไลน์ไม่มีเวลาหรอก” → “เล่าให้ฟังหน่อย อะไรที่กินเวลา” (เรื่องเกจช้าจะโผล่มา) → “ถ้าเกจพร้อมใน 4 นาที การวัดจะทำทันไหม”"
    ),
    trio: b(
      "Ask Somchai: “You run start-up — what would make this check easy?” He gives you the fix: zero the gauge during warm-up.",
      "ถามสมชาย: “คุณเป็นคนเริ่มเดินไลน์ อะไรจะทำให้การวัดนี้ง่ายขึ้น” เขาจะให้วิธีแก้: ตั้งศูนย์เกจระหว่างวอร์มเครื่อง"
    ),
    teach: b(
      "The hidden gauge problem only appears if you ask. Reading the partner is not politeness — it is where the solution is.",
      "ปัญหาเกจที่ซ่อนอยู่จะโผล่มาก็ต่อเมื่อเราถาม การอ่านอีกฝ่ายไม่ใช่แค่มารยาท แต่เป็นที่ที่คำตอบซ่อนอยู่"
    ),
  },
  {
    code: "H1 · Round 1",
    title: b("The shipment on hold", "ล็อตที่ถูกกักไว้"),
    hidden: b(
      "The customer needs only 400 tyres this week, for 50 new trucks going into service; the other 800 are stock for the next two months. You haven't told anyone, because you promised the full order and don't want to look as if you over-promised.",
      "จริง ๆ แล้วสัปดาห์นี้ลูกค้าต้องการแค่ 400 เส้น สำหรับรถใหม่ 50 คันที่จะเริ่มวิ่ง อีก 800 เส้นเป็นสต็อกสำหรับ 2 เดือนข้างหน้า คุณยังไม่ได้บอกใคร เพราะสัญญาไว้เต็มจำนวน และไม่อยากดูเหมือนรับปากเกินตัว"
    ),
    them: b(
      "Judged on on-time-in-full delivery and revenue; this customer is 18% of her target. She promised Friday. She fears losing the account and looking careless — and feels Quality never faces the customer.",
      "ถูกวัดผลด้วยการส่งของครบตรงเวลาและยอดขาย ลูกค้ารายนี้คือ 18% ของเป่า เธอสัญญาวันศุกร์ไปแล้ว กลัวเสียลูกค้าและดูสะเพร่า และรู้สึกว่า Quality ไม่เคยต้องเจอลูกค้า"
    ),
    start: b(
      "“Nisa, I want you to keep your promise to this customer. Before we talk about the batch — what do they actually need on Friday?”\n“What happens for them if part arrives Friday and the rest next week?”\n“What would you need from Quality to keep your promise?”",
      "“คุณนิสา เราอยากให้คุณรักษาคำพูดกับลูกค้ารายนี้ได้ ก่อนจะคุยเรื่องล็อต วันศุกร์นี้เขาต้องใช้อะไรจริง ๆ”\n“ถ้าส่งบางส่วนวันศุกร์ ที่เหลือสัปดาห์หน้า ลูกค้าจะเป็นอย่างไร”\n“คุณต้องการอะไรจาก Quality เพื่อรักษาคำพูดกับลูกค้า”"
    ),
    need: b("Keep the batch on hold until the re-inspection result, and agree by Wednesday noon what the customer is told.", "ยังกักล็อตไว้จนผลตรวจซ้ำออก และตกลงกันภายในเที่ยงวันพุธว่าจะแจ้งลูกค้าอย่างไร"),
    smaller: b("Ship the 450 unaffected tyres on Friday; the held batch waits for the result.", "ส่งยาง 450 เส้นที่ไม่ได้รับผลกระทบวันศุกร์ ส่วนล็อตที่กักไว้รอผลตรวจ"),
    first: b("Call the customer together on Wednesday morning.", "โทรหาลูกค้าด้วยกันเช้าวันพุธ"),
    give: b("Ask the plant for a weekend re-inspection to finish by Friday noon; join her call with the customer.", "ขอให้โรงงานตรวจซ้ำในกะวันหยุดให้เสร็จเที่ยงวันศุกร์ และเข้าร่วมคุยกับลูกค้าด้วย"),
    push: b(
      "“Sales will sign for the risk.” → “I want you to keep your promise. If 7 in 60 reach this customer, what does that do to the account? What do they need this week?”",
      "“ฝ่ายขายเซ็นรับความเสี่ยงเอง” → “เราอยากให้คุณรักษาคำพูดได้ ถ้ายังมีตำหนิ 7 ใน 60 ไปถึงลูกค้า บัญชีนี้จะเป็นยังไง แล้วสัปดาห์นี้เขาต้องใช้อะไรจริง ๆ”"
    ),
    trio: b(
      "Ask Wanida: “What is possible on the delivery side if we decide by Wednesday?” She offers two drops for the same cost.",
      "ถามวนิดา: “ถ้าเราตัดสินใจได้ภายในวันพุธ ฝั่งขนส่งทำอะไรได้บ้าง” เธอจะเสนอแบ่งส่ง 2 เที่ยวในราคาเท่าเดิม"
    ),
    teach: b(
      "The split delivery was there all along. It appears only when Quality asks what the customer needs — not what Sales promised.",
      "ทางแบ่งส่งมีอยู่ตั้งแต่แรก แต่จะเห็นก็ต่อเมื่อ Quality ถามว่าลูกค้าต้องการอะไร ไม่ใช่ถามว่าฝ่ายขายสัญญาอะไรไว้"
    ),
  },
  {
    code: "F4 · Round 2",
    title: b("Ninety minutes in peak month", "90 นาที ในเดือนที่งานหนักที่สุด"),
    hidden: b(
      "You are worried about the audit too — a failed audit would hurt you more than lost output. You would accept something that does not stop the line.",
      "จริง ๆ คุณก็กังวลเรื่อง audit ถ้า audit ไม่ผ่าน จะกระทบคุณมากกว่ายอดผลิตที่หายไป คุณยอมรับได้ถ้าไม่ต้องหยุดไลน์"
    ),
    them: b(
      "Judged on output and OEE; peak month and 3% behind; the plant director asks about volume every morning. The last Quality training took half a day and taught nothing new. Quietly worried about the audit too.",
      "ถูกวัดด้วยยอดผลิตและ OEE เดือนที่งานหนักที่สุด ช้ากว่าแผน 3% ผู้อำนวยการโรงงานถามเรื่องยอดทุกเช้า อบรม Quality ครั้งก่อนใช้ครึ่งวันและไม่ได้อะไรใหม่ ลึก ๆ ก็กังวลเรื่อง audit เหมือนกัน"
    ),
    start: b(
      "“Carlos, I know this is your toughest month — so I've designed this around your line, not mine.”\n“When in a shift could three people step away for thirty minutes without the line stopping?”\n“What would a failed audit mean for your line?”",
      "“คุณคาร์ลอส ผมรู้ว่าเดือนนี้หนักที่สุดของคุณ ผมเลยออกแบบเรื่องนี้ให้เข้ากับไลน์ของคุณ ไม่ใช่ของผม”\n“ในหนึ่งกะ ช่วงไหนที่ 3 คนออกมาได้ 30 นาทีโดยไลน์ไม่หยุด”\n“ถ้า audit ไม่ผ่าน จะกระทบไลน์ของคุณอย่างไร”"
    ),
    need: b("All 24 final-inspection operators trained on the new standard before the audit.", "อบรมพนักงานตรวจขั้นสุดท้ายครบ 24 คนตามมาตรฐานใหม่ก่อนวัน audit"),
    smaller: b("One shift this week — six operators, three at a time, 30 minutes at handover.", "1 กะในสัปดาห์นี้ 6 คน ครั้งละ 3 คน 30 นาทีตอนเปลี่ยนกะ"),
    first: b("Fifteen minutes with your shift leader tomorrow to pick the slots.", "คุยกับหัวหน้ากะของคุณ 15 นาทีพรุ่งนี้ เพื่อเลือกช่วงเวลา"),
    give: b("The boundary-sample board brought to the line, a ten-minute refresher card, and Production named to the customer as the team that led it.", "ยกบอร์ดตัวอย่างชิ้นงานก้ำกึ่งไปที่ไลน์ การ์ดทบทวน 10 นาที และบอกลูกค้าว่าฝ่ายผลิตเป็นทีมที่นำเรื่องนี้"),
    push: b(
      "“It's peak month — not possible.” → “I know — that is why I designed it around your line. What if it never stops the line: three people at a time, at handover?”",
      "“เดือนนี้งานหนักที่สุด เป็นไปไม่ได้” → “ผมรู้ ผมเลยออกแบบให้เข้ากับไลน์ของคุณ ถ้าไลน์ไม่ต้องหยุดเลย อบรมครั้งละ 3 คนตอนเปลี่ยนกะ ได้ไหม”"
    ),
    trio: b(
      "Ask Ploy, in front of Carlos and with respect: “How does handover work on your shift?” She gives you the 06:00 overlap.",
      "ถามพลอยต่อหน้าคาร์ลอสอย่างให้เกียรติ: “ช่วงเปลี่ยนกะของกะคุณทำงานกันอย่างไร” เธอจะบอกเรื่องช่วงซ้อนกะ 06:00 น."
    ),
    teach: b(
      "The first no is information, not an ending. A planned retreat — full ask, trial, first step — with something given first, a date, and the door kept open.",
      "คำว่า “ไม่” ครั้งแรกคือข้อมูล ไม่ใช่จุดจบ ถอยอย่างมีแผน: สิ่งที่ต้องการจริง ลองก่อน ก้าวแรก พร้อมช่วยเขาก่อน กำหนดวันที่ และเปิดประตูไว้เสมอ"
    ),
  },
  {
    code: "H4 · Round 2",
    title: b("The launch date", "วันเปิดตัว"),
    hidden: b(
      "The campaign's hero visual and the dealer launch pack feature the 16- and 17-inch sizes; the 18-inch is under 10% of the first-month forecast. What you fear is looking unreliable in front of the regional board, not the sales.",
      "ภาพหลักของแคมเปญและชุดเปิดตัวสำหรับดีลเลอร์ใช้ขนาด 16 และ 17 นิ้ว ขนาด 18 นิ้วมีไม่ถึง 10% ของยอดขายที่คาดไว้เดือนแรก สิ่งที่คุณกลัวจริง ๆ คือดูไม่น่าเชื่อถือต่อหน้า regional board ไม่ใช่ยอดขาย"
    ),
    them: b(
      "Judged on first-quarter launch sales; the campaign is paid for and booked. Senior and short of time; her first answer to any delay is no. What she fears is looking unreliable in front of the regional board.",
      "ถูกวัดด้วยยอดขายไตรมาสแรกหลังเปิดตัว แคมเปญจ่ายเงินและจองแล้ว อาวุโสและไม่มีเวลา คำตอบแรกต่อการเลื่อนคือ “ไม่” สิ่งที่กลัวคือดูไม่น่าเชื่อถือต่อหน้า regional board"
    ),
    start: b(
      "“Kanya, I want this launch to land on the date. I have good news on five sizes, and one decision we need to make together.”\n“What exactly has the board been told?”\n“Which sizes carry the campaign and the first month's sales?”",
      "“คุณกันยา ผมอยากให้การเปิดตัวนี้ตรงวัน มีข่าวดีเรื่อง 5 ขนาด และมีอีกเรื่องหนึ่งที่เราต้องตัดสินใจด้วยกัน”\n“ตอนนี้ board ได้รับข้อมูลว่าอะไรบ้าง”\n“ขนาดไหนที่เป็นหัวใจของแคมเปญและยอดขายเดือนแรก”"
    ),
    need: b("Launch on the date with the five released sizes; the 18-inch size follows when it passes.", "เปิดตัวตามวันด้วย 5 ขนาดที่ผ่านแล้ว ขนาด 18 นิ้วตามมาเมื่อผ่านการทดสอบ"),
    smaller: b("The same, with a “more sizes coming” line for the campaign and a date for the sixth size.", "แบบเดียวกัน พร้อมข้อความ “ขนาดอื่นกำลังตามมา” ในแคมเปญ และวันที่ของขนาดที่ 6"),
    first: b("I join your board update this week.", "ผมเข้าร่วมตอนคุณรายงาน board สัปดาห์นี้"),
    give: b("Extra test shifts to save up to a week, and a short weekly test update she can forward upward.", "เพิ่มกะทดสอบเพื่อร่นเวลาได้สูงสุด 1 สัปดาห์ และสรุปผลทดสอบสั้น ๆ ทุกสัปดาห์ให้เธอส่งต่อได้"),
    push: b(
      "“Borderline means it passed, doesn't it?” → “It means we can't size the risk on the road yet. What I can give you is five sizes on the date and a date for the sixth — and I'll stand next to you when you tell the board.”",
      "“ก้ำกึ่งก็แปลว่าผ่าน ไม่ใช่เหรอ” → “แปลว่าเรายังประเมินความเสี่ยงตอนใช้งานจริงไม่ได้ สิ่งที่ผมให้ได้คือ 5 ขนาดตามวัน และวันที่ของขนาดที่ 6 และผมจะยืนข้างคุณตอนแจ้ง board”"
    ),
    trio: b(
      "Ask Tanin: “What have the dealers actually ordered in the 18-inch?” The 6% comes out — and helps Kanya say yes.",
      "ถามธนินท์: “ดีลเลอร์สั่งขนาด 18 นิ้วไว้เท่าไรจริง ๆ” ตัวเลข 6% จะออกมา และช่วยให้กันยาตอบตกลง"
    ),
    teach: b(
      "A senior's first no is a position. Her interest — credibility with the board — was where the yes was. Options and something given first moved her; arguing harder would not.",
      "คำว่า “ไม่” ครั้งแรกของผู้บริหารคือจุดยืน สิ่งที่เธอห่วงจริง ๆ คือความน่าเชื่อถือต่อ board และนั่นคือทางไปสู่คำว่า “ได้” ทางเลือกและการช่วยเธอก่อนทำให้เธอขยับ การเถียงให้หนักขึ้นไม่ได้ช่วย"
    ),
  },
];

/* ---------- คำนำของแต่ละสไลด์ ---------- */
const INTRO = {
  pushEn1: b("ACTIVITY · WHEN THEY PUSH BACK HARD — ANSWER SHEET 1–4, HANDED OUT AFTER THE ACTIVITY", "ACTIVITY · เมื่ออีกฝ่ายค้านแรง ๆ — เฉลยข้อ 1–4 แจกหลังจบกิจกรรม"),
  pushEn2: b("ACTIVITY · WHEN THEY PUSH BACK HARD — ANSWER SHEET 5–7, HANDED OUT AFTER THE ACTIVITY", "ACTIVITY · เมื่ออีกฝ่ายค้านแรง ๆ — เฉลยข้อ 5–7 แจกหลังจบกิจกรรม"),
  pushEn3: b("ACTIVITY · WHEN THEY PUSH BACK HARD — ANSWER SHEET 8–10, HANDED OUT AFTER THE ACTIVITY", "ACTIVITY · เมื่ออีกฝ่ายค้านแรง ๆ — เฉลยข้อ 8–10 แจกหลังจบกิจกรรม"),
  say: b("ACTIVITY · WHAT I THINK — AND WHAT I SAY — ANSWER SHEET, HANDED OUT AFTER THE ACTIVITY", "ACTIVITY · สิ่งที่คิดในใจ — กับสิ่งที่พูดออกไป — เฉลย แจกหลังจบกิจกรรม"),
};

const FOOTER = "Designed by Thepparith (Teejay) Senamngern · 3 Dec 2026";

/* ---------------------------------- CSS ---------------------------------- */
const ANSWER_CSS = `
${RR_THEME_ROOT}
.ans{position:fixed;inset:0;background:#0d1729e6;z-index:70;display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px);font-family:${RR_PROMPT_STACK}}
.answin{background:var(--bg);border:1px solid var(--line);border-radius:16px;width:min(980px,100%);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px #0008}
.anshead{padding:16px 22px 18px;border-bottom:1px solid var(--line);background:var(--card);display:flex;flex-direction:column;gap:14px;flex-shrink:0}
.anshead-top{display:flex;align-items:center;justify-content:flex-end;gap:10px;width:100%}
.anshead-title{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0;width:100%}
.ansact{font-family:var(--mono);font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:var(--green);border-radius:99px;padding:6px 12px;line-height:1.2}
.anshead h2{margin:0;font-size:clamp(17px,2.8vw,20px);font-family:var(--mono);color:var(--ink);line-height:1.35;font-weight:800}
.anshead-sub{margin:0;font-size:12px;color:var(--muted);line-height:1.5}
.anshead-tools{display:flex;align-items:center;gap:8px;flex-shrink:0}
.anslang{display:flex;gap:4px;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:3px}
.anslang button{border:0;background:transparent;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;color:var(--muted);cursor:pointer}
.anslang button.on{background:var(--brand);color:#fff}
.ansclose{border:1px solid var(--line);background:var(--card);color:var(--muted);width:36px;height:36px;border-radius:10px;font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
.ansclose:hover{color:var(--ink);border-color:#b8c4dc}
.anstab{flex-shrink:0;display:flex;gap:4px;padding:10px 22px 0;border-bottom:1px solid var(--line);overflow-x:auto;background:var(--card)}
.anstab button{border:0;background:transparent;padding:9px 13px;font-size:12px;font-weight:800;color:var(--muted);cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}
.anstab button.on{color:var(--brand);border-bottom-color:var(--brand)}
.ansbody{overflow-y:auto;padding:20px 22px 32px;flex:1 1 auto;min-height:0;font-size:14px;line-height:1.75}
.ansnote{font-size:12px;color:var(--muted);font-style:italic;margin:0 0 14px}
.ansfoot{padding:10px 22px;border-top:1px solid var(--line);font-size:10px;color:var(--muted);background:var(--card);flex-shrink:0}
.anscard{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:0 0 14px}
.anscard .num{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--soft-blue);color:var(--brand);font-family:var(--mono);font-weight:900;font-size:12px;margin-right:8px}
.anscard h3{margin:0 0 10px;font-size:16px;color:var(--ink);display:flex;align-items:center;flex-wrap:wrap}
.anscard .role{font-weight:500;color:var(--muted);font-size:13px}
.ansrow{margin:8px 0}
.ansrow b{display:block;font-size:12px;color:var(--brand);text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px}
.ansrow p{margin:0;color:var(--ink)}
.ansquote{background:var(--soft-blue);border-left:3px solid var(--brand);border-radius:6px;padding:8px 12px;margin:4px 0;color:var(--ink)}
.ansquote.pre{white-space:pre-line}
.anssection{margin:0 0 26px}
.anssection h3{margin:0 0 6px;font-size:20px;color:var(--ink);font-family:var(--mono)}
.anssection .sub{margin:0 0 14px;font-size:13px;color:var(--muted)}
.ansbox{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:0 0 14px}
.ansbox h4{margin:0 0 6px;font-size:13px;color:var(--brand);text-transform:uppercase;letter-spacing:.06em}
.ansbox p{margin:0;white-space:pre-line}
.ansbox.warn{background:var(--soft-amber);border-color:var(--brand)}
.ansbox.final{background:var(--soft-green);border-color:var(--green)}
.ansbox.final h4{color:var(--green)}
@media(max-width:640px){
  .ans{padding:6px}
  .anshead{padding:12px 14px 14px;gap:12px}
  .anshead h2{font-size:16px}
  .anshead-sub{font-size:11px}
  .ansbody{padding:14px 14px 24px;font-size:13px}
  .anstab{padding:8px 14px 0}
}
`;

/* ------------------------------ Component ------------------------------ */
function Answers({ lang, onLang, onClose }) {
  const [tab, setTab] = useState("push");
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const tabs = [
    ["push", lang === "th" ? "เมื่อค้านแรง ๆ" : "Push back"],
    ["say", lang === "th" ? "คิด vs พูด" : "Think vs say"],
    ["round", lang === "th" ? "เฉลย 4 รอบ" : "4 rounds"],
  ];

  return (
    <div className="ans" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <style>{ANSWER_CSS}</style>
      <div className="answin" role="dialog" aria-modal="true" aria-label={lang === "th" ? "เฉลย" : "Model answers"}>
        <div className="anshead">
          <div className="anshead-top">
            <div className="anshead-tools">
              <div className="anslang" role="group" aria-label="Language">
                <button type="button" className={lang === "th" ? "on" : ""} onClick={() => onLang("th")}>ไทย</button>
                <button type="button" className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>EN</button>
              </div>
              <button type="button" className="ansclose" onClick={onClose} aria-label="Close">×</button>
            </div>
          </div>
          <div className="anshead-title">
            <span className="ansact">{lang === "th" ? "กิจกรรมที่ 1" : "Activity 1"}</span>
            <h2>{lang === "th" ? "เฉลย · แจกหลังจบกิจกรรม" : "Model answers · handed out after the activity"}</h2>
            <p className="anshead-sub">
              {lang === "th"
                ? "ใช้ดูได้ทั้ง 3 แท็บด้านล่าง — เฉลยค้านแรง · คิด vs พูด · เฉลย 4 รอบ"
                : "Three tabs below — push-back · think vs say · 4-round answers"}
            </p>
          </div>
        </div>

        <div className="anstab">
          {tabs.map(([id, label]) => (
            <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>

        <div className="ansbody">
          {tab === "push" && (
            <div className="anssection">
              <h3>{lang === "th" ? "เมื่ออีกฝ่ายค้านแรง ๆ — เฉลยข้อ 1–10" : "When they push back hard — answer sheet 1–10"}</h3>
              <p className="ansnote">{L(INTRO.pushEn1, lang)} · {lang === "th" ? "ได้ยิน · เห็น · ตอบอย่างใจเย็น — เป็นหนึ่งในหลายแบบที่ดี ยังไม่ขออะไร — ค่อยขอทีหลัง" : "Hear · see · a calm reply — one good version, not the only one. No request yet — that comes after."}</p>
              {PUSHBACK.map((x) => (
                <div className="anscard" key={x.n}>
                  <h3><span className="num">{x.n}</span>{L(x.role, lang)}</h3>
                  <div className="ansrow"><b>{lang === "th" ? "ได้ยิน" : "I hear"}</b><p>{L(x.hear, lang)}</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "เห็น" : "I see"}</b><p>{L(x.see, lang)}</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "แสดงว่าเราได้ยิน" : "Show you heard them"}</b><p className="ansquote">“{L(x.heard, lang)}”</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "ทวนว่าเข้าใจถูกไหม" : "Check what you understood"}</b><p className="ansquote">“{L(x.check, lang)}”</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "ถามเพื่อเข้าใจเพิ่ม" : "Ask to understand more"}</b><p className="ansquote">“{L(x.ask, lang)}”</p></div>
                </div>
              ))}
            </div>
          )}

          {tab === "say" && (
            <div className="anssection">
              <h3>{lang === "th" ? "สิ่งที่คิดในใจ — กับสิ่งที่พูดออกไป" : "What I think — and what I say"}</h3>
              <p className="ansnote">{L(INTRO.say, lang)} · {lang === "th" ? "เป็นหนึ่งในหลายแบบที่ดี เลือกประโยคที่ชอบไปใช้ได้" : "One good version, not the only one. Keep the line you like."}</p>
              {SAY.map((x) => (
                <div className="anscard" key={x.n}>
                  <h3><span className="num">{x.n}</span>{lang === "th" ? "ข้อ " + x.n : "Line " + x.n}</h3>
                  <div className="ansrow"><b>{lang === "th" ? "ในหัว" : "In my head"}</b><p className="ansquote">“{L(x.head, lang)}”</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "พูดแทนว่า" : "Say instead"}</b><p className="ansquote">“{L(x.say, lang)}”</p></div>
                  <div className="ansrow"><b>{lang === "th" ? "ทำไมได้ผล" : "Why it works"}</b><p>{L(x.why, lang)}</p></div>
                </div>
              ))}
            </div>
          )}

          {tab === "round" && (
            <div className="anssection">
              <h3>{lang === "th" ? "ตัวอย่างคำตอบ · 4 รอบ" : "Model answers · 4 rounds"}</h3>
              <p className="ansnote">{lang === "th" ? "เป็นหนึ่งในหลายแบบที่ดี ไม่ใช่คำตอบเดียว เลือกประโยคที่ชอบไปใช้ได้" : "One good version, not the only one. Take one line you like."}</p>
              {ROUND_ANSWERS.map((r, i) => (
                <div className="anssection" key={i}>
                  <h3>{r.code}</h3>
                  <p className="sub">{L(r.title, lang)}</p>
                  <div className="ansbox warn"><h4>{lang === "th" ? "สิ่งที่ซ่อนอยู่" : "What was hidden"}</h4><p>{L(r.hidden, lang)}</p></div>
                  <div className="ansbox"><h4>{lang === "th" ? "ตอนนั้นเขากำลังเจออะไรอยู่" : "What was going on for them"}</h4><p>{L(r.them, lang)}</p></div>
                  <div className="ansbox"><h4>{lang === "th" ? "เริ่มพูดอย่างไร — ประโยคแรก และคำถาม 2 ข้อ" : "How to start — first sentence and two questions"}</h4><p className="ansquote pre">{L(r.start, lang)}</p></div>
                  <div className="ansbox">
                    <h4>{lang === "th" ? "ขออะไร" : "What to ask for"}</h4>
                    <div className="ansrow"><b>{lang === "th" ? "สิ่งที่ฉันต้องการจริง ๆ" : "What I really need"}</b><p>{L(r.need, lang)}</p></div>
                    <div className="ansrow"><b>{lang === "th" ? "ถ้าเขาปฏิเสธ — ขอสิ่งที่เล็กลง" : "If they say no — something smaller"}</b><p>{L(r.smaller, lang)}</p></div>
                    <div className="ansrow"><b>{lang === "th" ? "ก้าวแรก และวันที่" : "The first step, and the date"}</b><p>{L(r.first, lang)}</p></div>
                    <div className="ansrow"><b>{lang === "th" ? "สิ่งที่ฉันทำให้เขาได้" : "What I can do for them"}</b><p>{L(r.give, lang)}</p></div>
                  </div>
                  <div className="ansbox"><h4>{lang === "th" ? "เขาค้านว่าอะไร และคำตอบที่ดี" : "What they said against it — and a good answer"}</h4><p>{L(r.push, lang)}</p></div>
                  <div className="ansbox"><h4>{lang === "th" ? "ถ้าเล่น 3 คน — ดึงคนที่สองเข้ามา" : "In a trio — bring in the second person"}</h4><p>{L(r.trio, lang)}</p></div>
                  <div className="ansbox final"><h4>{lang === "th" ? "รอบนี้สอนอะไรเรา" : "What this round teaches"}</h4><p>{L(r.teach, lang)}</p></div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ansfoot">{FOOTER}</div>
      </div>
    </div>
  );
}
  return Answers;
}
const Answers = makeAnswers();

function Activity1View({ lang, setLang, onHome }) {
  const [roundId, setRoundId] = useState(1);
  const [selectedMap, setSelectedMap] = useState({});
  const [activeRole, setActiveRole] = useState(null);
  const [confirmRole, setConfirmRole] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [unlocked, setUnlocked] = useState(1);
  const [visited, setVisited] = useState({});

  const round = ROUNDS.find((r) => r.id === roundId);
  const readIds = visited[roundId] || [];
  const allRoundsPlayed = ROUNDS.every((r) => (visited[r.id] || []).length > 0);

  usePromptFonts();

  const resetSession = () => {
    setRoundId(1);
    setUnlocked(1);
    setVisited({});
    setSelectedMap({});
    setActiveRole(null);
    setConfirmRole(null);
    setShowAnswers(false);
    rrClearProgress();
  };

  if (!round) {
    return (
      <div className="rr">
        <style>{CSS}</style>
        <p>{lang === "th" ? "ไม่พบรอบที่เลือก" : "Round not found"}</p>
      </div>
    );
  }

  const pickRound = (id) => {
    if (id > unlocked) return;
    setRoundId(id);
  };

  const finishRoundAndGoNext = () => {
    const next = roundId + 1;
    if (next > ROUNDS.length || readIds.length === 0) return;
    setUnlocked((u) => Math.max(u, next));
    setRoundId(next);
    setActiveRole(null);
    setConfirmRole(null);
    try {
      document.querySelector(".round-step")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {}
  };

  const pickRole = (roleId) => {
    if (!round.available) return;
    setSelectedMap((prev) => ({ ...prev, [String(roundId)]: roleId }));
  };

  const selectedRole = selectedMap[String(roundId)] ?? null;

  const openRole = (role) => {
    setVisited((prev) => {
      const seen = new Set(prev[roundId] || []);
      seen.add(role.id);
      return { ...prev, [roundId]: [...seen] };
    });
    setActiveRole(role);
  };

  const selectedRoleObj = round.roles.find((r) => r.id === selectedRole) || null;
  const docReadForSelection = Boolean(selectedRole && readIds.includes(selectedRole));

  return (
    <div className="rr">
      <style>{CSS}</style>
      <div className="rr-wrap">
        <div className="docbar">
          <button type="button" className="homebtn" onClick={onHome}>
            {lang === "th" ? "← หน้าแรก" : "← Home"}
          </button>
          <span className="actbadge">{lang === "th" ? "กิจกรรมที่ 1" : "Activity 1"}</span>
          <button
            type="button"
            className="resetprog"
            onClick={() => {
              const ok = window.confirm(
                lang === "th"
                  ? "ล้างความคืบหน้าทุกรอบ (รอบที่ปลดล็อก · บทที่อ่าน · บทที่เลือก) แล้วเริ่มใหม่?"
                  : "Clear all round progress and start over?",
              );
              if (!ok) return;
              resetSession();
            }}
          >
            {lang === "th" ? "รีเซ็ตความคืบหน้า" : "Reset progress"}
          </button>
          <div className="langbar" role="group" aria-label="Language">
            <button type="button" className={lang === "th" ? "on" : ""} onClick={() => setLang("th")}>ไทย</button>
            <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
          </div>
        </div>

        <div className="stepper">
          <div className="step done">
            <span className="step-num">1</span>
            <span>{lang === "th" ? "เลือกรอบ" : "Select round"}</span>
          </div>
          <span className="step-line" />
          <div className={`step${selectedRole ? " done" : " active"}`}>
            <span className="step-num">2</span>
            <span>{lang === "th" ? "เลือกบท" : "Select role"}</span>
          </div>
          <span className="step-line" />
          <div className={`step${activeRole || docReadForSelection ? " done" : selectedRole ? " active" : ""}`}>
            <span className="step-num">3</span>
            <span>{lang === "th" ? "เปิดเอกสาร" : "Open document"}</span>
          </div>
        </div>

        <div className="round-step">
          <div className="roundbar">
            {ROUNDS.map((r) => {
              const locked = r.id > unlocked;
              const played = (visited[r.id] || []).length > 0;
              return (
                <button
                  key={r.id}
                  className={`roundtab${roundId === r.id ? " on" : ""}${locked ? " locked" : ""}${played ? " played" : ""}`}
                  onClick={() => pickRound(r.id)}
                  disabled={locked}
                  aria-disabled={locked}
                >
                  <div className="roundtab-top">
                    <span className="roundnum">{locked ? "🔒" : r.id}</span>
                    <span>{lang === "th" ? `รอบที่ ${r.id}` : `Round ${r.id}`}</span>
                    {played && <span className="playedmark" title={lang === "th" ? "เล่นแล้ว" : "Played"}>✓ {lang === "th" ? "เล่นแล้ว" : "Played"}</span>}
                  </div>
                  <small>{L(r.subtitle, lang)}</small>
                </button>
              );
            })}
          </div>
        </div>

        <main className="docmain">
          <div className="sectionhead">
            <h2>{L(round.title, lang)}</h2>
            <p className="sectionsub">{L(round.subtitle, lang)}</p>
          </div>

        <div className="grid">
          {round.roles.map((role) => {
            const selected = selectedRole === role.id;
            const read = readIds.includes(role.id);
            return (
              <div key={role.id} className={`card${selected ? " sel" : ""}`} style={{ "--accent": `var(--${role.tone})`, "--soft": `var(--soft-${role.tone})` }}>
                <div className="strip" />
                <button type="button" className="card-main" onClick={() => pickRole(role.id)}>
                  <div className="cardhead">
                    <span className="rolebadge" aria-hidden="true">{role.id}</span>
                    <span className="chip">{L(role.code, lang)}</span>
                    {read && <span className="readmark">✓ {lang === "th" ? "อ่านแล้ว" : "Read"}</span>}
                  </div>
                  <h3>{L(role.name, lang)}</h3>
                  <p className="play">{L(role.play, lang)}</p>
                  <div className={`arrow${selected ? " on" : ""}`}>
                    {selected
                      ? (lang === "th" ? "✓ เลือกแล้ว · กดเปิดเอกสาร" : "✓ Selected · Press Open document")
                      : (lang === "th" ? "เลือกบทนี้ →" : "Select this role →")}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {(() => {
          const showFinish = readIds.length > 0 && roundId < ROUNDS.length && roundId + 1 > unlocked;
          return (
            <div className="openrow">
              <div className={`openrow-bar${showFinish ? " openrow-bar--split" : ""}`}>
                <button
                  type="button"
                  className={`openbtn primary${round.available && selectedRoleObj ? " ready" : ""}`}
                  disabled={!round.available || !selectedRoleObj}
                  onClick={() => { if (selectedRoleObj) setConfirmRole(selectedRoleObj); }}
                >
                  {lang === "th" ? "เปิดเอกสาร →" : "Open document →"}
                </button>
                {showFinish && (
                  <button
                    type="button"
                    className="openbtn finish"
                    onClick={finishRoundAndGoNext}
                  >
                    {lang === "th" ? "เสร็จรอบนี้ · ไปรอบถัดไป →" : "Round complete · go to next →"}
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {allRoundsPlayed && (
          <div className="answersrow">
            <button className="answersbtn" onClick={() => setShowAnswers(true)}>
              {lang === "th" ? "ดูเฉลย · แจกหลังจบทั้ง 4 รอบ →" : "View model answers · after all 4 rounds →"}
            </button>
          </div>
        )}

        {!round.available && (
          <div className="notice">
            {lang === "th"
              ? `ยังไม่ได้รับเอกสารของ Round ${round.id} จึงแสดงเฉพาะโครงสร้าง 3 บท (A/B/C) ไว้ก่อน เมื่อได้เอกสาร ให้เพิ่มข้อมูลใน ROUNDS ด้วยโครงสร้างเดียวกับ Round 1–4 ได้เลย`
              : `No brief was supplied for Round ${round.id}, so only the three role slots (A/B/C) are shown. When the documents arrive, add it to ROUNDS using the same shape as Rounds 1–4.`}
          </div>
        )}
        </main>

        {confirmRole && (
          <div className="cf-overlay" onMouseDown={(e) => e.target === e.currentTarget && setConfirmRole(null)}>
            <div className="cf-dialog" role="dialog" aria-modal="true" aria-label={lang === "th" ? "ยืนยันการเปิดเอกสารลับ" : "Confirm opening confidential document"}>
              <div className="cf-head">
                <span className="cf-stamp">{lang === "th" ? "เอกสารลับ" : "CONFIDENTIAL"}</span>
                <h2>{lang === "th" ? "ยืนยันก่อนเปิดเอกสาร" : "Confirm before opening"}</h2>
              </div>
              <p className="cf-text">
                {lang === "th"
                  ? `คุณกำลังจะเปิดเอกสารของ ${L(confirmRole.name, lang)} · ${L(confirmRole.play, lang)} เอกสารฉบับนี้เป็นความลับ ห้ามเปิดก่อนที่วิทยากรจะเฉลยเรื่องที่ซ่อนอยู่ และห้ามให้ผู้อื่นดู`
                  : `You are about to open the brief for ${L(confirmRole.name, lang)} · ${L(confirmRole.play, lang)}. This document is confidential. Do not open it before the facilitator reveals the secrets, and do not show it to anyone.`}
              </p>
              <div className="cf-actions">
                <button className="cf-cancel" onClick={() => setConfirmRole(null)}>
                  {lang === "th" ? "ยกเลิก" : "Cancel"}
                </button>
                <button className="cf-confirm" onClick={() => { openRole(confirmRole); setConfirmRole(null); }}>
                  {lang === "th" ? "ยืนยัน · เปิดเอกสาร" : "Confirm · Open document"}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeRole && (
          <Modal
            key={`${round.id}-${activeRole.id}`}
            round={round}
            role={activeRole}
            lang={lang}
            onLang={setLang}
            onClose={() => setActiveRole(null)}
          />
        )}

        {showAnswers && (
          <Answers lang={lang} onLang={setLang} onClose={() => setShowAnswers(false)} />
        )}
      </div>
    </div>
  );
}

export default function RoundRoleViewer() {
  const [lang, setLang] = useState(rrReadLang);
  const [screen, setScreen] = useState("home");
  usePromptFonts();

  useEffect(() => {
    rrClearProgress();
  }, []);

  const setLangPersist = (l) => {
    setLang(l);
    rrStorageSet(RR_STORE_LANG, l);
  };

  if (screen === "home") {
    return (
      <Home
        lang={lang}
        onLang={setLangPersist}
        onStart={() => setScreen("a1")}
        onStart2={() => setScreen("a2")}
      />
    );
  }
  if (screen === "a2") {
    return <Activity2 lang={lang} onLang={setLangPersist} onHome={() => setScreen("home")} />;
  }
  return <Activity1View lang={lang} setLang={setLangPersist} onHome={() => setScreen("home")} />;
}
