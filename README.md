# Smart-Home-IoT

## Thông báo thiết bị và cảm biến trên iPhone

1. Với cơ sở dữ liệu đã có schema và seed, chạy [database/notifications.sql](database/notifications.sql). Script tạo các bảng lưu lựa chọn thông báo theo tài khoản và lưu điện thoại đã đăng ký.
2. Trong thư mục `mobile`, liên kết dự án Expo với `npx eas-cli@latest init` nếu chưa có EAS Project ID. Profile `development` trong `eas.json` dùng để tạo bản cài nội bộ cho iPhone.
3. Dùng tài khoản Apple Developer có quyền với bundle identifier, đăng ký iPhone với `npx eas-cli@latest device:create` rồi tạo build bằng `npx eas-cli@latest build --profile development --platform ios`. Khi EAS yêu cầu, cấu hình thông tin ký ứng dụng và khóa APNs.
4. Cài build lên iPhone rồi chạy Metro bằng `npx expo start --dev-client --lan`. Sau khi đăng nhập, mở **Cá nhân → Cài đặt thông báo**, bật push trên điện thoại, cấp quyền hệ thống và bật từng mục trong tab **Cảm biến** hoặc **Thiết bị**.

Backend gửi push khi có cảnh báo mới từ firmware. Riêng cảm biến chuyển động ở cửa, ESP32 an ninh có thể gửi `motion: true` (hoặc `1`) trong telemetry. Backend gửi một thông báo cho mỗi đợt chuyển động và cho phép thông báo tiếp theo khi cảm biến trở về `false` hoặc `0`. Các loại `GAS_LEAK`, `HIGH_TEMPERATURE`, `INTRUSION`, `DRY_SOIL` và `SOIL_DRY` được ánh xạ theo phòng. Với loại cảnh báo khác, firmware cần gửi `sensorCode` khớp với mã cảm biến đã seed. Nếu bật bảo mật nâng cao cho Expo Push Service, điền `EXPO_ACCESS_TOKEN` vào `backend/.env`.

Với thiết bị, backend gửi push khi ESP32 xác nhận trạng thái thực sự thay đổi, ví dụ đèn bật, bơm tắt hoặc cửa mở khóa. Bản tin trạng thái đầu tiên, bản tin retained và bản tin lặp không tạo push.

Mỗi cảm biến nhiệt độ đã bật thông báo sẽ gửi push khi telemetry đạt từ 35 °C. Mỗi đợt nóng gửi một lần. Sau khi nhiệt độ giảm về 33 °C hoặc thấp hơn, đợt tiếp theo có thể gửi lại. Để đổi ngưỡng chung cho các phòng, đặt `HIGH_TEMPERATURE_C` trong `backend/.env` và khởi động lại backend.

[Hướng dẫn cấu hình Expo Push Notifications](https://docs.expo.dev/push-notifications/push-notifications-setup/)
