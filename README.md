# CoHonCave Bot 🧧

Bot kinh tế ảo + cá cược cho server **CoHonCave**. Người chơi kiếm **Vàng Mã** (tiền ảo 100%) bằng hoạt động trong server, rồi mang đi cược minigame.

> ⚠️ Vàng Mã là **tiền ảo hoàn toàn**, không nạp/rút/quy đổi tiền thật. Giữ đúng như vậy để tuân thủ Discord ToS.

## Tính năng

**Kiếm Vàng Mã**
- **Nhắn tin**: `2 chữ = 1 điểm`, mỗi emoji `= 3 điểm`, tối đa 15 điểm/tin. Cooldown 5s, chuẩn hóa tiếng Việt (NFD), chống spam (tin quá ngắn, 1 ký tự lặp, tin na ná nhau).
- **Voice** (phòng ≥ 2 người, bỏ kênh AFK), mỗi phút: nền `+2`, bật mic `+5`, share màn hình `+3`, bật cam `+10`.
- **Gửi ảnh**: `+10`, cooldown 30s.
- **`/daily`**: điểm danh mỗi ngày (theo giờ VN, UTC+7) + thưởng streak.

**Lệnh**
- `/balance [user]` — xem số dư
- `/daily` — điểm danh nhận thưởng
- `/coinflip <cửa> <tiền>` — cá cược đen đỏ, thắng x2
- `/top` — bảng xếp hạng đại gia

Tất cả con số cân bằng nằm trong [`src/config.js`](src/config.js).

## Chạy local

```bash
npm install
cp .env.example .env   # rồi điền token, id, DATABASE_URL
npm start
```

Cần một Postgres đang chạy (đặt `DATABASE_URL`). Slash command tự đăng ký cho `GUILD_ID` khi bot khởi động.

## Bật Privileged Intents (bắt buộc)

Vào [Discord Developer Portal](https://discord.com/developers/applications) → app của bạn → **Bot** → bật:
- **MESSAGE CONTENT INTENT**
- **SERVER MEMBERS INTENT**

(`GuildVoiceStates` không cần bật thủ công.)

## Deploy lên Railway

1. Push code này lên GitHub.
2. Trên Railway: **New Project → Deploy from GitHub repo**.
3. Thêm **Database → PostgreSQL** vào project.
4. Vào service bot → tab **Variables**, đặt:
   - `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (tham chiếu tới plugin Postgres)
   - `DATABASE_SSL` = `false` nếu dùng kết nối nội bộ Railway (mặc định)
5. Railway tự build (Nixpacks) và chạy `npm start`. Bot là **worker always-on**, không cần mở port.

Schema DB được tạo tự động lúc khởi động (idempotent).

## Cấu trúc

```
src/
  config.js            # mọi con số cân bằng
  index.js             # entry: intents, wiring, login
  deploy-commands.js   # đăng ký slash command (guild)
  db/                  # pool, schema, truy vấn users/transactions
  lib/                 # currency (format), time (UTC+7), text (NFD + chống spam)
  services/            # economy (thưởng, daily), voiceTracker (tick 60s)
  events/              # messageCreate, interactionCreate
  commands/            # balance, daily, coinflip, top
```
