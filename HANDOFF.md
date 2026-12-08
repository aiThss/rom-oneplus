# HANDOFF — Kho ROM Việt (`oneplus.aiths.cloud`)
Updated: 2026-12-09 bởi Antigravity

## 1. Yêu cầu đã triển khai
- [x] Bỏ hoàn toàn màn hình *"Danh mục đang ẩn"* (khi mở `/` hoặc tab bị tắt sẽ tự nhảy sang tab đang bật đầu tiên theo thứ tự cấu hình trong Admin — hiện là `Flashing Guide`) qua `resolveActiveView` trong `lib/model.ts` & `components/rom/library.tsx`.
- [x] Nghiên cứu & cập nhật theo nguồn `https://roms.danielspringer.at/index.php?view=ota` (nguồn đã ngừng SuperFlasher): bỏ ghi chú lỗi thời về SuperFlasher, cập nhật `archiveUrl` sang `?view=files`, giữ thêm metadata OTA (`model`, `otaVersion`, `buildTimestamp`, `securityPatch`).
- [x] Nâng cấp Bước 1 của `Flashing Guide`: giữ mục **1A. Tool FFF & Driver** (Google Drive custom links), bổ sung mục **1B. File ROM Full OTA** nhúng trực tiếp bộ chọn Firmware OTA (gợi ý sẵn `OP 15`, cho đổi mọi máy/khu vực/phiên bản, bấm tải trực tiếp & Mirror Google Drive 1 chạm).
- [x] Đồng bộ toàn bộ nút Mirror & yêu cầu link sang group bot Telegram `https://t.me/jinmups_vn` (`TELEGRAM_MIRROR_GROUP_URL` + `TelegramMirrorButton` dùng chung hỗ trợ cả URL sẵn và `resolveUrl` ngầm).
- [x] Bỏ hoàn toàn mật khẩu trang quản trị:
  - `/aiths` (`app/aiths/page.tsx`) và `/api/auth/*` trả **HTTP 404** (ẩn hẳn).
  - `/api/aiths/*` chỉ nhận short-lived HS256 JWT (`iss: admin.aiths.cloud`, `aud: oneplus-rom`, TTL ≤ 180s) ký bằng `ADMIN_HUB_SECRET` từ trung tâm `https://admin.aiths.cloud`.
  - Bỏ bắt buộc `ADMIN_USERNAME`/`ADMIN_PASSWORD` khi khởi động Docker (`runtime/serve.mjs`, `docker-compose.yml`).

## 2. Bước vận hành Dokploy (VPS `167.254.240.145`)
- Mở Dokploy → service `rom-oneplus` → Environment Variables:
  - Thêm `ADMIN_HUB_SECRET` lấy từ file local (gitignored) `d:\memory\Rom Onelus\.local\dokploy-admin-hub-secret.txt`.
  - Xóa `ADMIN_USERNAME` và `ADMIN_PASSWORD`.
  - Redeploy container sau khi push `main`.

## 3. Lệnh kiểm tra
```powershell
Set-Location "d:\memory\Rom Onelus"
npm test
npm run typecheck
npm run build
```
