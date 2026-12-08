# Smart Home IoT

Ứng dụng Expo quản lý 5 khu vực trong nhà, theo dõi cảm biến, điều khiển thiết bị và xem lịch sử. Backend Express kết nối Supabase PostgreSQL, nhận dữ liệu ESP32 qua MQTT và cập nhật ứng dụng qua Socket.IO.

```text
ESP32 ↔ MQTT broker ↔ Backend Express ↔ Supabase PostgreSQL
                           ↕ HTTP và Socket.IO
                         Ứng dụng Expo
```

## 1. Chuẩn bị và clone repo

Cài Git và Node.js 24 LTS kèm npm. Các lệnh bên dưới dùng PowerShell trên Windows. Để kiểm thử ứng dụng trên điện thoại, cài Expo Go tương thích Expo SDK 58. Phần phần cứng cần firmware tương ứng cho từng ESP32 và Arduino IDE hoặc Wokwi để chạy. [Tài liệu Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)

```powershell
git clone https://github.com/MinhLeez-max/Smart-Home-IoT.git
Set-Location Smart-Home-IoT
node --version
npm --version
```

| Thư mục | Nội dung |
|---|---|
| [database](database) | Cấu trúc PostgreSQL, dữ liệu mẫu và bảng cài đặt thông báo |
| [backend](backend) | API Express, kết nối PostgreSQL, MQTT và Socket.IO |
| [mobile](mobile) | Ứng dụng React Native với Expo Router |

## 2. Tạo và khởi tạo database Supabase

1. Đăng nhập [Supabase Dashboard](https://supabase.com/dashboard), chọn **New project**, đặt tên và lưu mật khẩu database. Chọn vùng gần máy chạy backend.
2. Khi project sẵn sàng, mở **SQL Editor**. Chạy toàn bộ từng file trong một truy vấn riêng theo đúng thứ tự sau.

   | Thứ tự | File | Kết quả |
   |---|---|---|
   | 1 | [schema.sql](database/schema.sql) | Tạo cấu trúc các bảng chính |
   | 2 | [seed.sql](database/seed.sql) | Tạo role, phòng, ESP32, thiết bị và cảm biến mẫu |
   | 3 | [notifications.sql](database/notifications.sql) | Tạo bảng cài đặt thông báo và đăng ký điện thoại |

   Chạy `schema.sql` và `seed.sql` một lần trên database mới. Nếu database đã có dữ liệu dự án, dùng bước kiểm tra bên dưới để xác nhận dữ liệu trước khi thay đổi. Với bản cài đã có schema và seed, có thể chạy riêng `notifications.sql`.

3. Kiểm tra số dòng sau khi seed.

   ```sql
   SELECT
       (SELECT count(*) FROM public.rooms) AS rooms,
       (SELECT count(*) FROM public.controllers) AS controllers,
       (SELECT count(*) FROM public.devices) AS devices,
       (SELECT count(*) FROM public.sensors) AS sensors;
   ```

   Kết quả mẫu là **5 phòng, 5 bộ điều khiển, 12 thiết bị và 12 cảm biến**.

4. Trong project, mở **Connect → Direct → Session pooler → URI**. Chọn cổng `5432` và sao chép toàn bộ URI. Thay phần mật khẩu giữ chỗ bằng mật khẩu database. Mã hóa URL riêng phần mật khẩu nếu có ký tự đặc biệt, chẳng hạn `@` thành `%40` hoặc `#` thành `%23`. [Hướng dẫn kết nối Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)
5. Trong **Database Settings → SSL Configuration**, tải chứng chỉ CA và lưu tại `backend/.supabase-ca.crt`. Backend dùng biến `DATABASE_CA_FILE` để xác minh chứng chỉ của PostgreSQL. Dùng URI kết nối thuần, bỏ các tham số TLS như `sslmode` và `sslrootcert` khỏi URI. [Hướng dẫn TLS của Supabase](https://supabase.com/docs/guides/database/psql)

## 3. Cài và chạy backend

Mở terminal tại thư mục gốc của repo.

```powershell
Set-Location backend
npm ci
if (-not (Test-Path -LiteralPath '.env')) { Copy-Item .env.example .env }
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Mở `backend/.env`, thay các giá trị mẫu và dùng chuỗi ngẫu nhiên từ lệnh trên cho `JWT_SECRET`.

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@POOLER_HOST:5432/postgres
DATABASE_CA_FILE=.supabase-ca.crt
JWT_SECRET=THAY_BANG_CHUOI_NGAU_NHIEN
MQTT_URL=mqtt://broker.hivemq.com:1883
MQTT_PREFIX=smarthome-student-261126
SENSOR_SAVE_INTERVAL=30000
HIGH_TEMPERATURE_C=35
```

- Điền **URI thật đã sao chép từ Supabase** vào `DATABASE_URL`. Host và username của Session pooler phụ thuộc project.
- `MQTT_URL` trong ví dụ dùng HiveMQ Public Broker để thử nghiệm. Prefix phải khớp với firmware và giá trị `Controllers.MqttTopic` từ seed. Với bản cài riêng, chọn một prefix riêng trước khi seed. Thay chuỗi prefix trong `seed.sql`, trong `MQTT_PREFIX` và trong firmware. Với khóa cửa và thiết bị thật, dùng broker riêng có xác thực.
- `SENSOR_SAVE_INTERVAL` dùng mili giây. `HIGH_TEMPERATURE_C` dùng độ C.
- Giữ `backend/.env` ngoài Git. Nếu đã đặt mật khẩu hoặc token trong file kiểm thử tự tạo, cũng giữ file đó ngoài Git.

Chạy backend và giữ terminal mở.

```powershell
npm run dev
```

Mở terminal khác để xác nhận API.

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

Kết quả mong đợi là HTTP 200 với `server: online` và `database: connected`. Để khởi động bằng lệnh chạy thông thường, dùng `npm start`.

## 4. Cài và chạy mobile

Từ thư mục gốc, mở terminal riêng.

```powershell
Set-Location mobile
npm ci
```

Tạo `mobile/.env` theo một trong hai cách dưới đây.

### Điện thoại kết nối tới backend trên máy Windows

Chạy `ipconfig` và lấy IPv4 ở mục **Wi-Fi** hoặc **Ethernet** đang dùng. Thay IP ví dụ bằng IP của máy bạn. Điện thoại và máy phải truy cập được nhau qua mạng nội bộ.

```dotenv
EXPO_PUBLIC_APP_NAME=Smart Home
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.20:3000
```

Thử mở `http://192.168.1.20:3000/api/health` từ trình duyệt điện thoại trước khi đăng nhập. Nếu chưa mở được, kiểm tra kết nối Wi-Fi và quyền truy cập của Node.js qua tường lửa Windows trên mạng riêng.

### Mobile kết nối tới backend đã triển khai

Dùng tên miền HTTPS của backend. Hai biến dùng chung domain. Đường dẫn API có `/api`, còn Socket.IO dùng URL gốc.

```dotenv
EXPO_PUBLIC_APP_NAME=Smart Home
EXPO_PUBLIC_API_URL=https://YOUR-BACKEND.onrender.com/api
EXPO_PUBLIC_SOCKET_URL=https://YOUR-BACKEND.onrender.com
```

Các biến `EXPO_PUBLIC_*` được đưa vào bundle. Chỉ đặt URL và cấu hình công khai trong file này.

### Mở ứng dụng

```powershell
npx expo start --go --lan
```

- **Điện thoại:** mở Expo Go và quét QR trong terminal. Dùng cùng Wi-Fi với máy chạy Metro.
- **Trình duyệt:** bấm `w` trong terminal hoặc mở `http://localhost:8081` nếu Metro dùng cổng mặc định.
- **Sau khi sửa `.env`:** dừng Metro rồi chạy lại `npx expo start --go --lan --clear`.

Đăng ký một tài khoản trong app, đăng nhập và mở **Phòng**. Với seed mặc định, bạn sẽ thấy 5 phòng. Role mặc định khi đăng ký là `USER`. [Hướng dẫn Expo CLI](https://docs.expo.dev/more/expo-cli/)

## 5. Kết nối 5 mạch ESP32

Repo hiện chứa backend, mobile và SQL. Dùng bộ firmware ESP32 hoặc dự án Wokwi của bạn để chạy phần cứng. Đặt Wi-Fi và MQTT broker trong từng firmware theo môi trường đang dùng.

| ESP32 | Phòng | Mã phòng |
|---|---|---|
| `esp32-01` | Phòng khách | `livingroom` |
| `esp32-02` | Phòng ngủ | `bedroom` |
| `esp32-03` | Nhà bếp | `kitchen` |
| `esp32-04` | Cửa và an ninh | `security` |
| `esp32-05` | Sân vườn | `garden` |

Với prefix mặc định, base topic của mạch nhà bếp là `smarthome-student-261126/kitchen`. Thay mã phòng cho mỗi mạch.

| Hậu tố topic | Hướng | Nội dung |
|---|---|---|
| `/status` | ESP32 → Backend | Chuỗi `online` hoặc `offline` |
| `/telemetry` | ESP32 → Backend | JSON số đo cảm biến |
| `/state` | ESP32 → Backend | JSON trạng thái thiết bị |
| `/alert` | ESP32 → Backend | JSON cảnh báo và trạng thái `active` |
| `/event` | ESP32 → Backend | JSON sự kiện, ví dụ khóa hoặc mở khóa |
| `/command` | Backend → ESP32 | JSON lệnh điều khiển hoặc đổi chế độ |

Các bản tin JSON từ ESP32 phải có `deviceId` theo bảng trên. Nếu gửi trường `room`, giá trị phải khớp topic. Dùng đúng mã thiết bị và cảm biến trong [seed.sql](database/seed.sql), chẳng hạn `temperature`, `gasDetected` hoặc `soilMoisture`. Với khóa cửa, firmware báo trạng thái bằng `locked`.

Bật từng mạch và xem Serial Monitor. Khi backend nhận bản tin mới, phòng tương ứng sẽ lên trực tuyến. Thử điều khiển một thiết bị mô phỏng và kiểm tra app cập nhật sau khi ESP32 phản hồi trạng thái.

## 6. Kiểm thử toàn bộ luồng

| Kiểm tra | Cách làm | Kết quả mong đợi |
|---|---|---|
| Database và API | Gọi `GET /api/health` | `database: connected` |
| Tài khoản và dữ liệu | Đăng ký, đăng nhập, mở Dashboard và Phòng | Có dữ liệu của 5 phòng |
| MQTT broker | Gọi `GET /api/mqtt/status` với JWT của tài khoản | `connected: true`, `subscribed: true` |
| Socket.IO | Với backend local ở `NODE_ENV=development`, mở `http://localhost:3000/socket-test.html` và nhập JWT | Nhận `socket:ready` và sự kiện `mqtt:*` khi có bản tin |
| Điều khiển và lịch sử | Thao tác trên thiết bị mô phỏng, chờ bản tin trạng thái | Thiết bị cập nhật, lịch sử ghi nhận lần đổi trạng thái |
| Thống kê | Chờ ESP32 gửi telemetry rồi chọn phòng, cảm biến và khoảng thời gian | Có số đo hoặc thông báo rõ khi chưa có dữ liệu |
| Cảnh báo | Dùng bản tin mô phỏng trên phòng thử nghiệm | Cảnh báo hiển thị bằng tiếng Việt, có thể đánh dấu đã đọc |

JWT được trả trong `data.accessToken` khi gọi `POST /api/auth/login` với JSON gồm `email` và `password`. Các API yêu cầu đăng nhập dùng header `Authorization: Bearer <token>`.

Kiểm tra mã TypeScript của mobile từ thư mục `mobile`.

```powershell
npx tsc --noEmit
```

## 7. Nhận push trên điện thoại

Công tắc thông báo theo cảm biến và thiết bị có thể kiểm tra trong Expo Go. Để nhận push thật trên iPhone khi app chạy nền hoặc đã đóng, cài bản native đã ký và cấu hình APNs. Với Android, dùng development build cùng cấu hình Firebase Cloud Messaging. [Hướng dẫn thiết lập Expo Push](https://docs.expo.dev/push-notifications/push-notifications-setup/)

### Tạo bản development build cho iPhone

1. Kiểm tra `extra.eas.projectId` và `ios.bundleIdentifier` trong [mobile/app.json](mobile/app.json). Repo đang được liên kết với một dự án EAS. Nếu dùng tài khoản Expo riêng, cập nhật `owner` trong bản sao, bỏ `extra.eas.projectId` cũ rồi chạy `npx eas-cli@latest init` để liên kết dự án bạn có quyền quản lý.
2. Đăng nhập Expo và dùng tài khoản Apple Developer có quyền ký ứng dụng cho bundle identifier. Từ `mobile`, đăng ký iPhone rồi tạo bản cài nội bộ theo profile `development`.

   ```powershell
   npx eas-cli@latest login
   npx eas-cli@latest device:create
   npx eas-cli@latest build --profile development --platform ios
   ```

3. Cấu hình khóa APNs cho dự án khi EAS yêu cầu. Cài build lên iPhone và chạy Metro cho development build.

   ```powershell
   npx expo start --dev-client --lan
   ```

4. Đăng nhập trong bản đã cài và mở **Cá nhân → Cài đặt thông báo**. Chọn **Bật push trên điện thoại này**, cấp quyền của iOS, rồi bật cảm biến hoặc thiết bị muốn theo dõi.

### Quy tắc thông báo hiện tại

- **Thiết bị:** ESP32 xác nhận trạng thái đã đổi, chẳng hạn đèn bật, bơm tắt hoặc cửa mở khóa. Trạng thái ban đầu, bản tin retained và bản tin lặp không gửi push.
- **Cảnh báo firmware:** Backend nhận các loại như `GAS_LEAK`, `HIGH_TEMPERATURE`, `INTRUSION`, `DRY_SOIL` và `SOIL_DRY`. Với loại khác, firmware có thể gửi `sensorCode` khớp dữ liệu seed.
- **Chuyển động ở cửa:** Bản tin telemetry của `esp32-04` báo `motion: true` hoặc `1` bắt đầu một đợt chuyển động. Backend có thể gửi lại khi cảm biến đã trở về `false` hoặc `0` và phát hiện đợt mới.
- **Nhiệt độ các phòng:** Cảm biến đã bật thông báo sẽ gửi push khi số đo đạt ngưỡng chung, mặc định **35 °C**. Ngưỡng phục hồi thấp hơn ngưỡng cảnh báo **2 °C**. Sửa `HIGH_TEMPERATURE_C` trong `backend/.env` rồi khởi động lại backend nếu muốn đổi ngưỡng.
- Nếu dự án Expo bật bảo mật nâng cao cho Push Service, điền `EXPO_ACCESS_TOKEN` vào môi trường **backend**.

## 8. Triển khai backend lên Render

1. Tạo **Web Service** trên Render từ repo GitHub. Chọn Node và đặt **Root Directory** là `backend`.
2. Đặt **Build Command** là `npm ci`, **Start Command** là `npm start` và **Health Check Path** là `/api/health`.
3. Thêm các biến từ bước 3 vào mục **Environment** của Render. Dùng `NODE_ENV=production` và để Render cung cấp `PORT`.
4. Thêm chứng chỉ CA dưới dạng **Secret File**. Ví dụ nếu tên file là `supabase-ca.crt`, đặt `DATABASE_CA_FILE=/etc/secrets/supabase-ca.crt`. [Tài liệu Web Service](https://render.com/docs/web-services) · [Biến môi trường và Secret Files](https://render.com/docs/configure-environment-variables)
5. Sau khi deploy, mở `https://YOUR-BACKEND.onrender.com/api/health` để xác nhận kết nối. Cập nhật URL trong `mobile/.env`. Nếu dùng EAS profile `preview` hoặc `production` với backend riêng, cập nhật các URL công khai của profile tương ứng trong [mobile/eas.json](mobile/eas.json) rồi build lại.

## Xử lý lỗi thường gặp

| Hiện tượng | Cách kiểm tra |
|---|---|
| `Invalid URL` | Kiểm tra `DATABASE_URL` bắt đầu bằng `postgresql://` và có đủ username, host và database |
| `28P01` hoặc `password authentication failed` | Sao chép URI Session pooler từ đúng project, dùng mật khẩu database của project đó và mã hóa ký tự đặc biệt |
| `SELF_SIGNED_CERT_IN_CHAIN` hoặc `ENOENT` khi đọc CA | Kiểm tra chứng chỉ Supabase đã tải và đường dẫn `DATABASE_CA_FILE` có tồn tại từ thư mục chạy backend |
| `relation ... does not exist` | Xác nhận backend trỏ đúng project và đã chạy đủ 3 file SQL theo thứ tự |
| Expo Go mở được nhưng đăng nhập báo lỗi mạng | Thử `/api/health` trên điện thoại, kiểm tra 2 biến URL rồi khởi động lại Metro |
| MQTT kết nối nhưng phòng ngoại tuyến | Kiểm tra broker, prefix, mã phòng và `deviceId` trong Serial Monitor. Chờ bản tin mới từ ESP32 |
| Có cảnh báo trong app nhưng iPhone chưa nhận push | Kiểm tra bản cài đã ký, quyền thông báo trên iOS, khóa APNs, nút đăng ký push và công tắc của cảm biến |
