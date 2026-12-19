# Gym Master Mobile App (iOS & Android - React Native Expo)

Ứng dụng di động chính thức của **Hệ Thống Quản Lý Phòng Gym**, thiết kế giao diện gốc (Native UI) tối ưu riêng cho cả **iOS (Apple HIG)** và **Android (Material Design 3)**, kết nối chung vào `Backend` Express + SQL Server.

## Tính năng trên Mobile App

### 1. Phân hệ Hội viên (`HOIVIEN`)
- **Thẻ hội viên điện tử & Hồ sơ**: Xem mã hội viên, tuổi (hàm UDF `fn_TinhTuoi`), tổng chi tiêu (`fn_TongTienHoiVien`), cập nhật thông tin cá nhân & đổi mật khẩu.
- **Thống kê điểm danh 7 ngày trong tuần**: Theo dõi trực quan các ngày đã đến phòng tập và tổng số phút tập luyện.
- **Gói tập & Gói đã mua**: Xem bảng giá, đăng ký/nâng cấp gói trực tuyến kèm chọn phương thức thanh toán, theo dõi số ngày còn hạn và hủy gói.
- **Đặt lịch PT 1-1**: Chọn huấn luyện viên, ngày tập và khung giờ nhanh (chống trùng lịch qua `sp_DatLichPT`).
- **Lịch sử**: Tra cứu toàn bộ nhật ký Check-in/Check-out và hóa đơn Thanh toán.

### 2. Phân hệ Quản trị & Nhân viên (`ADMIN` / `NHANVIEN`)
- **Dashboard KPI & Biểu đồ doanh thu**: Xem doanh thu tổng, doanh thu tháng (`sp_BaoCaoDoanhThuTheoThang`), biểu đồ 12 tháng, gói tập phổ biến (`vw_ThongKe_GoiTap`).
- **Quầy Check-in di động 1 chạm**: Tìm kiếm hội viên theo tên/SĐT, bấm Check-in (`sp_CheckInHoiVien`) và Check-out ngay trên điện thoại.
- **Quản lý Hội viên**: Tìm kiếm, xem chi tiết hồ sơ và thêm mới hội viên (tự động cấp tài khoản).
- **Nghiệp vụ Đăng ký gói & Điều phối Lịch PT**: Đăng ký gói kèm thu tiền (Transaction ACID) và duyệt Hoàn thành / Hủy lịch PT nhanh.

## Hướng dẫn chạy trên iOS & Android

1. Đảm bảo `Backend` đang chạy ở cổng `5000`.
2. Cài đặt thư viện và khởi chạy Expo:
   ```bash
   cd Mobile
   npm install
   npx expo start
   ```
3. Mở ứng dụng:
   - **Điện thoại iPhone (iOS)**: Cài **Expo Go** từ App Store, dùng Camera quét mã QR trên Terminal.
   - **Điện thoại Android**: Cài **Expo Go** từ CH Play, mở Expo Go quét mã QR.
   - **Máy ảo**: Nhấn `a` (Android Emulator) hoặc `i` (iOS Simulator).
4. Nếu điện thoại thật và máy tính khác lớp mạng, bạn có thể mở mục **"Máy chủ API"** ở cuối màn hình Đăng nhập để nhập địa chỉ IP LAN của máy tính chạy Backend (ví dụ `http://192.168.1.10:5000/api`).
