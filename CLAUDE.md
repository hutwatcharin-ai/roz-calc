# RO Zero Thai — rozerothai.com

ฐานข้อมูล + เครื่องมือ Ragnarok Zero Global ภาษาไทย · Next.js 14 (App Router) + Supabase + Coolify (VPS 207.148.123.125, app uuid `x130k1pxl928ne421jk9i5ic`) · repo GitHub **สาธารณะ** `hutwatcharin-ai/roz-calc`

> **อ่าน `docs/GAME_MODEL.md` ก่อนทำงานที่แตะกติกาเกม เนื้อหาไกด์ หรือเครื่องมือ** — ภาพเกมที่เล่นจริง (ของใส่ ออปชัน ตลาด อาชีพ) · ทุกครั้งที่เจ้าของเว็บแก้ความเข้าใจผิดเรื่องเกม ให้เพิ่มหนึ่งบรรทัดในหัวข้อ 8 ของไฟล์นั้นทันที

## คำสั่งหลัก

- เทสต์: `npx vitest run` (~476 เทสต์) · typecheck: `npx tsc --noEmit` · build: `npx next build`
- ทดสอบ prod ในเครื่อง: `npx next start -p 3177` — **ฆ่า listener เก่าก่อนเสมอ** (`netstat -ano | findstr :3177` แล้ว taskkill) — server เก่าค้างพอร์ตทำให้ start ใหม่ตาย EADDRINUSE เงียบๆ แล้วหน้าเสิร์ฟ CSS เก่า 400/ไร้สไตล์
- deploy: push GitHub แล้ว `POST /api/v1/deploy?uuid=...` ที่ Coolify — **ห้าม deploy ถ้า push ยังไม่ติด** (network เครื่อง dev หลุดเป็นพักๆ push ล้มแล้ว deploy จะ build โค้ดเก่าเงียบๆ — เกิดมาแล้ว 2 ครั้ง) · grep ผล push ต้องรวมทั้ง "master -> master" และ "Everything up-to-date" (มีขีด)
- **`npm run deploy -- --path /บางหน้า --expect "ข้อความที่ต้องเจอ"`** = ตรวจ push → ยิง Coolify → รอจน origin เสิร์ฟของใหม่จริง → purge → แจ้ง Telegram พร้อมหัวข้อ commit (ต้องมี `TELEGRAM_BOT_TOKEN` ใน `.env.local` ไม่งั้นพิมพ์ข้อความออกจอแทน) · `--dry-run` ดูข้อความก่อนได้ ไม่ยิงจริง
- **หลัง deploy ทุกครั้ง: `npm run purge`** (Cloudflare cache HTML 24 ชม. redeploy ไม่บัสต์ให้ — เคยเสิร์ฟ /about เก่า Age 8,474 วิ หลัง deploy สำเร็จ) · ต้องมี `CLOUDFLARE_ZONE_ID` + `CLOUDFLARE_API_TOKEN` (สิทธิ์ Zone > Cache Purge เท่านั้น) ใน `.env.local` · ถ้ายังไม่มี token ต้องกด Purge Everything ในแดชบอร์ดเอง
- `COOLIFY_TOKEN` ใน `.env.local` = token `claude-roz-calc` (9 พ.ย. 2569, หมด 9 พ.ย. 2570): read+write+deploy เฉพาะโปรเจกต์ roz-calc ไม่มี read:sensitive (ค่า env อ่านได้เป็นว่าง เป็นเรื่องปกติ) · ค่ามีตัว `|` อยู่ข้างใน ห้าม `. ./.env.local` ใน bash (มันกลายเป็น pipe) ใช้ `node --env-file=.env.local` แทน
- กันบอท: `node --env-file=.env.local scripts/cloudflare-bots.mjs` (ดูก่อน) / `--apply` · ใช้ `CLOUDFLARE_BOTS_TOKEN` = token `claude-roz-bots` (หมด 9 พ.ย. 2570): โซน rozerothai.com สิทธิ์ Transform Rules/Zone Settings/Firewall Services/Bot Management/Zone WAF Edit + บัญชี Filter Lists/Turnstile Edit · แก้เฉพาะกฎที่ ref ขึ้นต้น `roz_` · สเปก `docs/superpowers/specs/2026-11-09-bot-protection-design.md`
- ⚠️ status ของ Coolify (`/api/v1/deployments/<uuid>`) เชื่อไม่ได้ — 3 ก.ย. ค้าง `running` ทั้งที่ container สลับแล้ว · เช็คของจริงที่ origin ตรงๆ: `curl -k --resolve rozerothai.com:443:207.148.123.125 https://rozerothai.com/<path>` (ข้าม Cloudflare)
- แก้ข้อมูลใน DB แล้วจะ verify ในเครื่อง: ลบ `.next/cache/fetch-cache` ก่อน build ไม่งั้นเห็นค่าเก่า (Next Data Cache ข้าม build)
- GA4 (`G-ZKTNY2H104`, property 552516626): event มีแค่ 3 — `page_view`(+content_group) / `search` / `tool_use` — **ห้ามเปลี่ยนชื่อ event/param** (ประวัติแตก) ทุกอย่างผ่าน `lib/analytics.ts` · ทดสอบในเครื่อง: build ด้วย `NEXT_PUBLIC_GA_DEBUG=1` แล้วดู DebugView · เปิดเว็บด้วย `?internal=1` ครั้งเดียวต่อเบราว์เซอร์เพื่อไม่ให้ตัวเองปนใน report · property ปิด history-based page_view ไว้ ถ้าเอา `send_page_view:false` ออกจะได้ page_view ซ้ำ

## ฐานข้อมูล (Supabase, project `qxqxpnqrchzdpvqpsjvv`)

- PostgREST ตัดที่ **1,000 แถวเงียบๆ** — ตารางเกินพันต้องใช้ `lib/fetch-all-rows.ts` (items 3,833 · monster_drops ~3,750 · spawns 2,688)
- ⚠️ `monsters.hit_100` / `monsters.flee_95` (เดิมชื่อ hit/flee — เคยตีความผิดมาแล้ว 1 วัน): **ไม่ใช่สเตตัสของมอน** แต่เป็นค่าฝั่งผู้เล่นจาก midgardhub — hit_100 = HIT ที่ตีมอนตัวนี้โดน 100%, flee_95 = FLEE ที่หลบมันได้ 95% · แสดงเป็นเป้าได้ตรงๆ **ห้ามบวก +20/+75 ทับ** · โอกาส: ตีโดน = clamp(100−(hit_100−HIT)), มันตีเราโดน = clamp(5+(flee_95−FLEE)) — ดู `lib/hit-flee.ts` + `lib/monster-thresholds.ts`
- ค่า 0 ใน hp/base_exp = sentinel ไม่รู้ค่า · agi/dex ที่ไม่รู้เป็น NULL (ไม่ใช่ 0)
- `monster_drops.rate` เป็น NULL ได้ = ดรอปที่เกมไม่เปิดเผยอัตรา (UI แสดง "ไม่ทราบอัตรา"/"?")
- ตารางเสริม: `cash_shop_items` (77, ราคา ณ 31 ส.ค. 2026) · `quest_npcs` (quest_id → sprite_code, 81 แถว)
- คอลัมน์แปลไทย `*_th`: quests (name/objective/description ครบ 766) · items.description_th (การ์ด 312) · skills.description_th (339 ตัวที่มีข้อความ) · cash_shop_items.description_th (77) — ไฟล์ต้นทางแปลอยู่ใน `data/*.json` regen ได้
- DDL/แก้ข้อมูลตรง: Supabase management API `POST /v1/projects/<ref>/database/query` (curl + `--data-binary @file` — ตัว python urllib โดน 403)

## แหล่งข้อมูลภายนอก — กติกาเข้ม

- **ห้าม fetch เด็ดขาด** (robots ระบุ ClaudeBot): ragnarokzero.wiki · ragnarokze.ro · assets.twroz.wiki · irowiki.org — ส่งผ่าน subagent ก็ห้ามเท่ากัน
- **เว็บทางการ `roz.mygnjoy.com` / `getporing.mygnjoy.com` อ่านได้แล้ว** (owner 15 ต.ค. 2569 สั่งเอากฎห้ามออก · robots.txt วันนั้นเหลือแค่ `User-Agent: * Allow: /` ไม่มีบรรทัด ClaudeBot แล้ว) · อ่านทีละหน้าเท่าที่ต้องใช้ ไม่ไล่ดูดทั้งเว็บ · robots.txt กลับมาบล็อก ClaudeBot (Cloudflare managed, 12 พ.ย. 2569) แต่ **owner สั่ง 12 พ.ย. 2569 ให้อ่านต่อทุกครั้งไม่ต้องถาม** — อ่านผ่าน Chrome ของ owner (claude-in-chrome) แบบอ่านอย่างเดียว · หน้าประกาศ `roz.mygnjoy.com/en/news/update/<เลข>` (มีตัวกรอง `?newsStatus=ongoing`) · subdomain mygnjoy อื่นที่ยังไม่เคยใช้ ถาม owner ก่อน
- **midgardhub.com**: ToS ห้าม bulk scrape/republish — ใช้ได้แค่ข้อมูล fact ที่อยู่ใน `docs/midgardhub-export/data/` (local เท่านั้น อยู่ใน .gitignore **ห้ามหลุดเข้า repo สาธารณะ** — เคยหลุดแล้วต้อง force-push ลบ) และให้เครดิตใน footer
- **ใช้ได้**: rozerodb.com (ยกเว้น `/api/`) — export อยู่ `docs/rozerodb-export/data/*.jsonl`, sprite NPC ดึงจาก `/assets/npcs/<code>.gif` · ragnarokzero.net (ยกเว้น /m/) · ratemyserver (ไอคอน item id-addressed — แต่ id ใหม่ๆ ได้ป้าย "No Image" md5 `a34c3279…` ต้อง reject) · static.divine-pride.net (รูป item ทาง PNG, robots เปิด) · rAthena raw GitHub
- `D:\RagnarokZero\data.grf` แตกได้ (owner 15 ต.ค. 2569 ยกเลิกกฎห้าม) — ใช้เครื่องมือของ owner: โค้ด `tools\GrfDiffTool` · ตัวติดตั้งอยู่ `D:\Data grf roz\GrfDiffTool` (shortcut บน Desktop, publish ทับด้วย `-o` ตาม README) อ่าน `D:\RagnarokZero\data.grf` ตรง ผลไปที่ `D:\Data grf roz\weekly` (ฐานแรกที่แตกจริง = 2026-10-29) · คู่มือ `D:\Data grf roz\GRF_WEEKLY_DIFF_GUIDE.md` · ⚠️ GRF ของเกมเป็น 0x300 "Event Horizon" — **GrfCL/GRF Editor เปิดไม่ได้** (snapshot 12/15 ต.ค. จึงมาจากไฟล์แตกเก่า 22 ก.ย.) ต้องใช้ `tools/grf-extract.mjs` (โปรแกรมเรียกผ่าน node) · entry flag 2 (MIXCRYPT, ~49,790 ไฟล์) ถอดได้แล้ว 29 ต.ค. (บั๊กเดิม: `Buffer#slice` เป็น view ใน shuffle) ตรงกับแตก 22 ก.ย. 49,786/49,786 · ตัวถอดต้นแบบของ Codex อยู่ `C:\Users\ASUS\grf_extraction_work\des.ts` · เปิดเกมค้างไว้ระหว่างรันได้ (Ragexe เปิดไฟล์แบบอ่านอย่างเดียว ทดสอบ 29 ต.ค.) — หยุดเฉพาะตอนมีตัวเขียนไฟล์ = patcher ยังลงแพทช์ · ไม่เอาไฟล์ดิบ GRF ทั้งก้อนขึ้น repo สาธารณะ
- ห้ามใช้ Divine-Pride API มา mirror DB

## คำสั่งบอท Telegram (@rozerothaibot)

owner พิมพ์ / ในแชตบอท: /news /inbox /check /today /week /up /events /find /help · โค้ดคำสั่ง `lib/telegram-bot.ts` (มีเทสต์) ตัวดึงข้อมูลจริง `lib/telegram-deps.ts` รับ webhook ที่ `app/api/telegram/route.ts` (เช็ก `TELEGRAM_WEBHOOK_SECRET` + ตอบเฉพาะแชต owner) · แก้รายการคำสั่งแล้วรัน `npx tsx --env-file=.env.local scripts/telegram-setup.mts` ให้เมนูอัปเดต · Coolify ต้องมี `TELEGRAM_BOT_TOKEN` `TELEGRAM_WEBHOOK_SECRET` `GA4_SERVICE_ACCOUNT_JSON` `GITHUB_DISPATCH_TOKEN` (fine-grained, repo นี้, Actions เขียนได้อย่างเดียว ใช้กับ /check)

## ประกาศ Discord ทางการ → "ทำข่าว"

ระบบ: ห้อง #ข่าวทางการ ในเซิร์ฟเวอร์ ROZ ข่าว ของเจ้าของเว็บ กด Follow 5 ช่องทางการไว้ ส่วนห้อง #ส่งต่อ เป็นโพสต์ผู้เล่นที่เจ้าของเว็บกด Forward มาเอง บอท ROZ Reader อ่านทุกชั่วโมงด้วย `scripts/discord-news.mjs` ผ่าน workflow `discord-news.yml` แล้วเก็บลง branch `discord-inbox` พร้อมส่ง Telegram รายงาน 14:00 นับประกาศที่ยังค้างให้ด้วย

เมื่อ owner บอก "ทำข่าว":
1. `npx tsx --env-file=.env.local scripts/discord-inbox.mts list` เพื่อดูประกาศที่ค้าง (เปิด worktree `../roz-inbox` ให้เอง) แล้วอ่านไฟล์ `.md` กับรูปใน `img/` · **ทำเฉพาะกลุ่ม NEW** กลุ่ม "LEFT FROM AN EARLIER ROUND" ห้ามแตะ เว้นแต่ owner ระบุเลข (#N) · ห้ามข้ามข่าวเอง — skip ได้เฉพาะ owner (`/skip` ใน Telegram หรือสั่งในแชตแล้วรัน `... skip #N`)
2. ประกาศทางการ แบ่งตามประเภท:
   - แพทช์หรือปิดปรับปรุง: แก้ข้อมูลที่ประกาศบอก (มอน/แมพ/ร้าน) และทำหน้า `/news/patch-*` + แถว NEWS + การ์ด (`scripts/build-news-cards.mts`)
   - อีเวนต์/คูปอง: ใส่หน้า `/news/events-<ปี-เดือน>`
   - โปรร้าน Kafra: ใส่หน้า cash shop ถ้าเกี่ยว
3. โพสต์ผู้เล่น (`kind: player`): เป็น**ข้ออ้าง** ไม่ใช่ข้อมูลยืนยัน ใส่เว็บได้เฉพาะพร้อมป้าย "ผู้เล่นรายงาน" + วันที่ และห้ามเขียนทับค่าที่มาจากเกม
4. ส่งพรีวิวตามปกติ ขึ้นเว็บเมื่อ owner บอก "ขึ้น" เท่านั้น
5. หลังขึ้นเว็บแล้ว: `scripts/discord-inbox.mts done <id หรือ #N...>` — **ต้องรันทุกรอบ แม้ไม่มีอะไรให้ mark** (`done` เปล่าๆ) เพราะมันปิดรอบ (`lastRun`) ไม่งั้นรอบหน้าข่าวรอบนี้กลับมาเป็น NEW · ถ้าแพทช์เพิ่มมอนหรือแมพ ให้รัน `... names` ใหม่ เพื่อให้ระบบจับชื่อในประกาศรอบหน้าได้

## รับอัปเดตเกม: คู่มือหลัก

owner พิมพ์ "แพทช์ลงแล้ว" (หรือถึงรอบที่ตั้งเวลาไว้ · "ตั้งรอบแพทช์" = ตั้งเวลาใหม่) → ใช้ชุดคำสั่ง `npm run patch` และทำตาม **`docs/UPDATE-RUNBOOK.md`** ทั้งชุดในรอบเดียว (ประกาศทางการ → ไฟล์เกม → เนื้อหา → รูป → ตามแก้จุดเก่า → พรีวิวชุดเดียว) · เปิด **`docs/UPDATE-LEDGER.md`** ก่อนทุกครั้ง (ประกาศที่ทำแล้ว, วันหมดอายุ, ของที่รอ) · ประกาศทางการชนะไฟล์เกม · เวลารีเซ็ตเขียน 11:00 น. เวลาไทย

## แพทช์ลงแล้ว → อ่านไคลเอนต์ใหม่ (ทำเองทั้งหมด)

owner ทำแค่: อัปเดตเกม แล้วกด Run ใน GrfDiffTool (~25 นาที) แล้วบอก "แพทช์ลงแล้ว" · ไม่ต้องแก้พาธใดๆ: `scripts/grf_snapshots.py` / `grf-snapshots.mjs` หาโฟลเดอร์ `D:\Data grf roz\weekly\<วันที่>` ใหม่สุดเอง (ห้ามกลับไปเขียนวันที่ลงโค้ด โดยเฉพาะ `scripts/dressup/zorder.py` ซึ่งถ้าแก้ ห้องแต่งตัวจะ re-export ทุกชิ้น)
1. `py -3 scripts/build-game-items.py "D:\RagnarokZero\System"` (System ของเกมที่แพทช์แล้ว) → `py -3 scripts/import-new-client-items.py` ดูก่อน แล้ว `--apply`
2. `node scripts/rename-items-to-game.mjs` ดูก่อน แล้ว `--apply` · `node --env-file=.env.local scripts/build-game-absent.mjs` (ลืมแล้วของใหม่ขึ้นป้าย "ไม่พบในเกม")
3. `node scripts/build-map-availability.mjs` (เปิดแมพจาก navi_map ใหม่) → `node --env-file=.env.local scripts/build-star-droppers.mjs` → แก้เทสต์ map-availability ถ้าพื้นที่เปลี่ยน
4. ห้องแต่งตัว: `npm run dress-up:build` → `npm run dress-up:upload` (ต้องอัปโหลดก่อน deploy)
   · พรีวิวหมวก/คอสตูมในหน้าไอเทม: `node scripts/keep-client-sprites.mjs` (ดึงภาพที่ GrfDiffTool ลบไปแล้วคืนจาก data.grf ลง `client-kept` · `dress-up:build` รันให้เองอยู่แล้ว) → `py -3 scripts/build-costume-fit.py` (`--new` = วาดเฉพาะแบบใหม่ ~1 นาที · เต็ม ~20 นาที ทำทั้งคอสตูมและหมวกธรรมดา)
5. ของใหม่อื่น (เควส NPC มอน): อ่าน `D:\RagnarokZero\System\OngoingQuestInfoList_enUS.lub` และ navi_npc/navi_mob ใน snapshot ด้วย `scripts/lub.py` · รูป NPC/มอนทำแบบ `scripts/build-event-2026-11-images.py`
6. ทำข่าวตามหัวข้อข้างบน · หน้าอีเวนต์ทำตามแบบ `/news/events-2026-10` (รูป NPC + /navi กดก๊อป ทุกพิกัด, ขั้นตอนมีเลข, ไอคอนของ, กล่อง REWARD) ที่ owner ชอบ

## แพทเทิร์นในโค้ดที่ต้องรักษา

- ตัวเลขที่ไม่รู้ = แสดง "—"/"ไม่ทราบ" ห้ามมโน · ค่าที่คำนวณจากตัวละคร = บอกว่าเป็นเพดานบน
- มอน Challenge (ชื่อ `C1 `–`C9 `, 159 ตัว): ซ่อน default ทุกหน้า — list ใช้ server filter `?c=1`, หน้าอื่นใช้ class `.cvariant` + `CVariantToggle`
- character context v2 (`lib/character-context.ts`): เก็บเลขที่เกมโชว์ตรงๆ (Max HP/HIT/FLEE) — parser migrate เซฟ v1 (vit/job/dex/agi/luk) ผ่านสูตรเดิมอัตโนมัติ ห้าม reject
- สำนวน UI: กระชับ ไม่ใช้ "แก" ไม่ใส่คำแก้ตัวยาวๆ — ข้อจำกัดเขียนสั้นๆ ตรงจุดที่ตัวเลขโชว์
- คำว่า "Slot" ไม่ใช่ "ช่อง" สำหรับช่องการ์ดในอุปกรณ์ · **ศัพท์อาวุธ/เกมใช้ตาม `docs/PLAYER_GLOSSARY.md`** (มีด ไม่ใช่กริช · คทา ไม่ใช่ไม้เท้า · สนับมือ · กาต้า · "ตีกี่ที" ไม่ใช่หมัด)
- component client ที่เป็น controlled input: ต้อง sync state ตาม prop/URL หลัง navigation (บั๊ก checkbox ดีดกลับเคยเกิด) · ห้ามส่ง function จาก server เข้า client component (500 เฉพาะ runtime, build จับไม่ได้ — พิสูจน์ด้วย `next start` ก่อน deploy)
- มีอีก Claude session ทำงาน repo นี้ขนานกันบ่อย: **ห้าม `git add -A`** (เลือกไฟล์รายตัว) · ห้าม `taskkill /IM node.exe` ทั้งเครื่อง
- **ภาพห้องแต่งตัว (dress-up)**: atlas+JSON ทุกชิ้นอยู่บน R2 (`NEXT_PUBLIC_DRESSUP_BASE`) ไม่อยู่ใน git · `npm run dress-up:build` (อ่านไคลเอนต์ที่แตกไว้ → `out/dress-up/` + `data/dress-up.json` index + `data/dress-up-manifest.json`, ทำเฉพาะชิ้นที่ไฟล์ต้นทางเปลี่ยน) แล้ว `npm run dress-up:upload` (ตั้ง CORS ให้ bucket + ส่งเฉพาะไฟล์ที่ bucket ยังไม่มี) · **bucket ต้องมี CORS** อนุญาต GET, HEAD จาก https://rozerothai.com, https://www.rozerothai.com, http://100.108.70.113:3178, http://localhost:3000 (หน้าเว็บดึง JSON/WebP ข้ามโดเมนมาวาดลง canvas) — สคริปต์ตั้งให้เองถ้า token มีสิทธิ์ ไม่งั้นตั้งใน dashboard R2 > bucket > Settings > CORS Policy · ตรวจด้วย `npm run dress-up:upload -- --check` (ต้องได้ 200 + Access-Control-Allow-Origin) · **ห้าม commit `out/dress-up/`** และห้ามเอาไฟล์ดิบไคลเอนต์ (.spr/.act/.pal/.imf/.lub) เข้า repo หรือ R2 · env R2: `R2_ACCOUNT_ID` `R2_ACCESS_KEY_ID` `R2_SECRET_ACCESS_KEY` `R2_BUCKET` — เช็กได้แค่ชื่อกับความยาว ห้ามพิมพ์ค่า

## ประวัติ/สถานะละเอียด

ดู `docs/SESSION_LOG.md` (อัปเดตท้าย session ใหญ่) · สเปกเก่าใน `docs/superpowers/specs/` · audit ที่ค้างใน `docs/SEO_AUDIT.md`, `docs/UX_AUDIT.md`
