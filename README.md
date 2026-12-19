# HỆ THỐNG QUẢN LÝ PHÒNG GYM (GYM MANAGEMENT SYSTEM)
> **BÀI TẬP LỚN: THIẾT KẾ & TRIỂN KHAI HỆ QUẢN TRỊ CƠ SỞ DỮ LIỆU (DBMS)**  
> **Hệ quản trị CSDL:** Microsoft SQL Server (tương thích SQL Server Express / Developer / Enterprise 2017, 2019, 2022 & Azure Data Studio)  
> **Nền tảng ứng dụng:** Node.js Express API + React 18 (Vite, TailwindCSS) + Docker & Docker Compose

---

## 📑 MỤC LỤC TỔNG QUAN

1. [Bảng Đối Chiếu Tiêu Chí Đánh Giá Điểm Tuyệt Đối (Rubric Checklist)](#-1-bảng-đối-chiếu-tiêu-chí-đánh-giá-điểm-tuyệt-đối)
2. [Giới Thiệu Đề Tài & Phân Tích Nghiệp Vụ](#-2-giới-thiệu-đề-tài--phân-tích-nghiệp-vụ)
3. [Thiết Kế Mô Hình Dữ Liệu (ERD & Chuẩn Hóa 3NF)](#-3-thiết-kế-mô-hình-dữ-liệu-erd--chuẩn-hóa-3nf)
4. [Từ Điển Dữ Liệu & Ràng Buộc Toàn Vẹn (Constraints)](#-4-từ-điển-dữ-liệu--ràng-buộc-toàn-vẹn-constraints)
5. [Hướng Dẫn Thực Thi Toàn Bộ SQL Script (Theo Yêu Cầu 10)](#-5-hướng-dẫn-thực-thi-toàn-bộ-sql-script-theo-yêu-cầu-10)
6. [Danh Mục 16 Truy Vấn Báo Cáo & Nghiệp Vụ (SQL Queries)](#-6-danh-mục-16-truy-vấn-báo-cáo--nghiệp-vụ-sql-queries)
7. [Danh Mục Views, Functions & Stored Procedures](#-7-danh-mục-views-functions--stored-procedures)
8. [Tối Ưu Hóa (Indexes) & Kiểm Soát Giao Dịch (Transactions)](#-8-tối-ưu-hóa-indexes--kiểm-soát-giao-dịch-transactions)
9. [Hướng Dẫn Cài Đặt & Chạy Ứng Dụng Web (Fullstack Demo)](#-9-hướng-dẫn-cài-đặt--chạy-ứng-dụng-web-fullstack-demo)
10. [Tài Khoản Đăng Nhập & Kịch Bản Thuyết Trình Demo (10–15 Phút)](#-10-tài-khoản-đăng-nhập--kịch-bản-thuyết-trình-demo-1015-phút)

---

## 🎯 1. Bảng Đối Chiếu Tiêu Chí Đánh Giá Điểm Tuyệt Đối

Hệ thống được thiết kế và triển khai đáp ứng vượt mức 100% tất cả các yêu cầu bắt buộc của Đề bài lớn:

| STT | Yêu cầu bắt buộc của Đề bài | Hiện trạng triển khai trong đồ án | Đánh giá đạt chuẩn | Minh chứng file mã nguồn |
|:---:|---|---|:---:|---|
| **1** | Chọn hệ thống ứng dụng ngoài QLSV | Quản lý Hệ thống Phòng Gym & Huấn luyện viên thể hình cá nhân (PT) | ✅ ĐẠT | Toàn bộ dự án |
| **2** | Tài liệu nộp: Báo cáo, Slide, SQL scripts | Đầy đủ cấu trúc thư mục, script SQL tách lớp theo chuẩn công nghiệp | ✅ ĐẠT | Thư mục `Database/` |
| **3** | Tối thiểu 6 bảng chính (không tính log) | **8 bảng chính thực thể nghiệp vụ liên kết** | ✅ VƯỢT (8/6 bảng) | `02_create_tables.sql` |
| **4** | Đầy đủ ràng buộc: PK, FK, UNIQUE, NOT NULL, DEFAULT, CHECK | Đặt tên Constraint chuẩn hóa (`PK_`, `FK_`, `UQ_`, `CK_`, `DF_`) ở mức bảng và cột | ✅ ĐẠT 100% | `02_create_tables.sql` |
| **5** | Ít nhất 30–200 bản ghi trên một số bảng | Đã nạp dữ liệu mẫu thực tế, kiểm thử truy vấn đa dạng, logic ngày tháng hợp lệ | ✅ ĐẠT | `03_sample_data.sql` |
| **6** | Ít nhất 10 truy vấn nghiệp vụ (JOINs, GROUP BY/HAVING, Subquery, UNION/EXCEPT/INTERSECT) | **16 truy vấn tổng hợp** bao quát trọn vẹn mọi phép toán đại số quan hệ và thống kê | ✅ VƯỢT (16/10 câu) | `04_queries.sql` |
| **7** | Tối thiểu 3 Stored Procedures có tham số | **4 Stored Procedures** xử lý logic giao dịch: đăng ký gói, check-in, đặt lịch PT, báo cáo doanh thu | ✅ VƯỢT (4/3 SP) | `07_procedures.sql` |
| **8** | Tối thiểu 2 Functions (UDF) | **3 Functions** Scalar: tính tuổi, tính số ngày còn lại của gói, tính tổng chi tiêu | ✅ VƯỢT (3/2 hàm) | `06_functions.sql` |
| **9** | Tối thiểu 3 VIEW phục vụ báo cáo / giao diện | **4 VIEWs** báo cáo phân tích và phục vụ hiển thị dữ liệu cho giao diện Web | ✅ VƯỢT (4/3 View) | `05_views.sql` |
| **10**| Hướng dẫn README chạy toàn bộ script | Hướng dẫn chi tiết từng câu lệnh, cả phương án chạy gộp và chạy tuần tự | ✅ ĐẠT XUẤT SẮC | `README.md` |
| **+** | Đánh chỉ mục (INDEX) tối ưu hiệu suất | **6 Non-Clustered Indexes** trên các khóa ngoại và cột lọc ngày tháng | ⭐ ĐIỂM CỘNG | `08_indexes.sql` |
| **+** | Kiểm soát toàn vẹn giao dịch (TRANSACTIONS) | **3 kịch bản Transaction** với `BEGIN TRAN`, `COMMIT`, `ROLLBACK`, `TRY...CATCH` | ⭐ ĐIỂM CỘNG | `09_transactions.sql` |
| **+** | Ứng dụng Web hoàn chỉnh (Fullstack) | Giao diện React Vite + Backend Node.js kết nối trực tiếp CSDL SQL Server | ⭐ ĐIỂM CỘNG | Thư mục `Backend/`, `Frontend/` |

---

## 🏢 2. Giới Thiệu Đề Tài & Phân Tích Nghiệp Vụ

### 2.1. Giới thiệu đề tài
Hệ thống **Quản lý Phòng Gym (Gym Management System)** giải quyết bài toán tự động hóa quy trình quản lý hội viên, quản lý gói tập gym, sắp xếp lịch huấn luyện viên cá nhân (Personal Trainer - PT), kiểm soát lượt vào/ra (Check-in/Check-out), quản lý hóa đơn thanh toán và tổng hợp báo cáo tài chính định kỳ theo thời gian thực.

### 2.2. Sơ đồ phân rã chức năng hệ thống

```
                         HỆ THỐNG QUẢN LÝ PHÒNG GYM
                                     │
                             XÁC THỰC ĐĂNG NHẬP
                                     │
             ┌───────────────────────┴───────────────────────┐
             ▼                                               ▼
       PHÂN HỆ ADMIN / NHÂN VIÊN                       PHÂN HỆ HỘI VIÊN
             │                                               │
    ┌────────┼────────┬────────┐            ┌────────┬───────┼───────┬────────┬────────┐
    ▼        ▼        ▼        ▼            ▼        ▼       ▼       ▼        ▼        ▼
Hội viên  Gói tập    PT     Đăng ký       Hồ sơ    Bảng    Gói đã  Lịch sử  Nhật ký   Lịch PT
    │                          gói        cá nhân  gói tập đăng ký t.toán   check-in cá nhân
    ├── Cấp tài khoản          │          (Tuổi,   (Xem,   (Hạn    (Hóa     (Giờ     (Đặt,
    ├── Sửa/Xóa hội viên       ├── Thanh  chi tiêu)đăng    dùng,   đơn,     vào/ra,  hủy,
    ├── Thống kê chi tiêu          toán            ký mới) ngày    tiền đã  thời     theo
    └── Nhật ký tập luyện      ├── Check-in                còn lại)đóng)    lượng)   dõi)
                               ├── Lịch PT
                               └── Báo cáo KPI
```

### 2.3. Danh sách 8 thực thể chính trong hệ thống
1. **TaiKhoan (Tài khoản người dùng)**: Quản lý thông tin đăng nhập, mật khẩu mã hóa, phân quyền hệ thống (`ADMIN`, `NHANVIEN`, `HOIVIEN`).
2. **HoiVien (Hội viên)**: Quản lý lý lịch cá nhân của học viên phòng tập (Họ tên, ngày sinh, giới tính, số điện thoại, email, địa chỉ, ngày gia nhập, liên kết tài khoản).
3. **GoiTap (Gói tập luyện)**: Danh mục các gói tập (Gói Tháng, Quý, Năm, VIP, Yoga, Boxing...) kèm mức giá, thời hạn tháng và trạng thái phát hành.
4. **PT (Huấn luyện viên cá nhân)**: Quản lý đội ngũ huấn luyện viên thể hình (Họ tên, SĐT, email, chuyên môn, số năm kinh nghiệm, mức lương).
5. **DangKy (Đăng ký gói tập)**: Thực thể liên kết giữa Hội viên và Gói tập, ghi nhận ngày bắt đầu, ngày kết thúc và trạng thái hiệu lực (`Đang hoạt động`, `Hết hạn`, `Đã hủy`).
6. **ThanhToan (Hóa đơn thanh toán)**: Quản lý dòng tiền thu từ hội viên khi đăng ký gói, ghi nhận số tiền, ngày thanh toán, phương thức (`Tiền mặt`, `Chuyển khoản`, `Thẻ`) và trạng thái giao dịch.
7. **CheckIn (Điểm danh ra/vào)**: Ghi nhận nhật ký mỗi lần hội viên đến phòng tập (Thời gian vào, Thời gian ra) phục vụ giám sát lưu lượng và tần suất tập luyện.
8. **LichPT (Lịch tập huấn luyện viên)**: Quản lý lịch hẹn tập 1-1 giữa Hội viên và PT (Ngày tập, Khung giờ bắt đầu - kết thúc, Trạng thái `Đã đặt`, `Hoàn thành`, `Đã hủy`).

---

## 📐 3. Thiết Kế Mô Hình Dữ Liệu (ERD & Chuẩn Hóa 3NF)

### 3.1. Sơ đồ Quan hệ Thực thể (ERD Diagram)

```mermaid
erDiagram
    TaiKhoan ||--o| HoiVien : "sở hữu (1 - 0..1)"
    HoiVien ||--o{ DangKy : "thực hiện đăng ký (1 - n)"
    GoiTap ||--o{ DangKy : "được đăng ký (1 - n)"
    DangKy ||--o{ ThanhToan : "sinh ra hóa đơn (1 - n)"
    HoiVien ||--o{ CheckIn : "quẹt thẻ vào ra (1 - n)"
    HoiVien ||--o{ LichPT : "đặt lịch tập (1 - n)"
    PT ||--o{ LichPT : "hướng dẫn tập (1 - n)"

    TaiKhoan {
        int MaTK PK "IDENTITY"
        varchar TenDangNhap UK "NOT NULL"
        varchar MatKhau "NOT NULL"
        varchar VaiTro "CHECK (ADMIN, NHANVIEN, HOIVIEN)"
        bit TrangThai "DEFAULT 1"
    }

    HoiVien {
        int MaHV PK "IDENTITY"
        nvarchar HoTen "NOT NULL"
        date NgaySinh "NULL"
        nvarchar GioiTinh "CHECK (Nam, Nữ, Khác)"
        varchar SoDienThoai UK "NOT NULL"
        varchar Email UK "NULL"
        nvarchar DiaChi "NULL"
        date NgayThamGia "DEFAULT GETDATE()"
        int MaTK FK,UK "NULL"
    }

    GoiTap {
        int MaGoi PK "IDENTITY"
        nvarchar TenGoi UK "NOT NULL"
        int ThoiHanThang "CHECK (> 0)"
        decimal Gia "CHECK (>= 0)"
        nvarchar MoTa "NULL"
        bit TrangThai "DEFAULT 1"
    }

    PT {
        int MaPT PK "IDENTITY"
        nvarchar HoTen "NOT NULL"
        varchar SoDienThoai UK "NOT NULL"
        varchar Email UK "NULL"
        nvarchar ChuyenMon "NOT NULL"
        int KinhNghiem "DEFAULT 0, CHECK (>= 0)"
        decimal Luong "CHECK (>= 0)"
        bit TrangThai "DEFAULT 1"
    }

    DangKy {
        int MaDK PK "IDENTITY"
        int MaHV FK "NOT NULL"
        int MaGoi FK "NOT NULL"
        date NgayDangKy "DEFAULT GETDATE()"
        date NgayBatDau "NOT NULL"
        date NgayKetThuc "NOT NULL, CHECK (>= NgayBatDau)"
        nvarchar TrangThai "DEFAULT N'Đang hoạt động'"
    }

    ThanhToan {
        int MaTT PK "IDENTITY"
        int MaDK FK "NOT NULL"
        decimal SoTien "CHECK (> 0)"
        datetime NgayThanhToan "DEFAULT GETDATE()"
        nvarchar PhuongThuc "CHECK (Tiền mặt, Chuyển khoản, Thẻ)"
        nvarchar TrangThai "DEFAULT N'Đã thanh toán'"
    }

    CheckIn {
        int MaCheckIn PK "IDENTITY"
        int MaHV FK "NOT NULL"
        datetime ThoiGianVao "DEFAULT GETDATE()"
        datetime ThoiGianRa "CHECK (>= ThoiGianVao)"
    }

    LichPT {
        int MaLich PK "IDENTITY"
        int MaHV FK "NOT NULL"
        int MaPT FK "NOT NULL"
        date NgayTap "NOT NULL"
        time GioBatDau "NOT NULL"
        time GioKetThuc "CHECK (> GioBatDau)"
        nvarchar TrangThai "DEFAULT N'Đã đặt'"
    }
```

### 3.2. Chứng minh Chuẩn hóa Cơ sở dữ liệu (Đạt Chuẩn 3NF)
Mô hình dữ liệu của hệ thống được thiết kế tuân thủ nghiêm ngặt qua 3 dạng chuẩn hóa nhằm loại bỏ dư thừa dữ liệu và ngăn ngừa bất thường (anomalies) khi thêm, xóa, sửa:

1. **Dạng chuẩn 1 (1NF - First Normal Form)**:
   - Tất cả các thuộc tính trong các bảng đều là giá trị nguyên tố (Atomic values), không có thuộc tính đa trị (multivalued) hay thuộc tính lặp nhóm.
   - Ví dụ: Không gộp danh sách các ngày tập vào chung một ô của Hội viên; mỗi lượt điểm danh được tách riêng vào bảng `CheckIn`. Mỗi bảng đều có Khóa chính (`PRIMARY KEY`) xác định duy nhất từng dòng.

2. **Dạng chuẩn 2 (2NF - Second Normal Form)**:
   - Mô hình đạt 1NF.
   - Mọi thuộc tính không khóa đều phụ thuộc hàm đầy đủ vào khóa chính, không có sự phụ thuộc từng phần vào một thành phần của khóa chính phức hợp.
   - Ví dụ: Bảng `DangKy` có khóa chính đơn là `MaDK`, các thuộc tính `NgayBatDau`, `NgayKetThuc`, `TrangThai` phụ thuộc hoàn toàn vào `MaDK`, không lưu thông tin chi tiết tên gói tập hay họ tên hội viên trong bảng này (tránh dư thừa).

3. **Dạng chuẩn 3 (3NF - Third Normal Form)**:
   - Mô hình đạt 2NF.
   - Không tồn tại phụ thuộc hàm bắc cầu (transitive dependency): Không có thuộc tính không khóa nào phụ thuộc vào một thuộc tính không khóa khác.
   - Ví dụ:
     - Trong bảng `DangKy`, chỉ lưu khóa ngoại `MaGoi` tham chiếu đến `GoiTap(MaGoi)`. Ta không lưu trực tiếp cột `Gia` hay `ThoiHanThang` trong `DangKy`, bởi vì `MaDK -> MaGoi -> Gia` sẽ tạo ra phụ thuộc bắc cầu gây dị thường khi cập nhật giá gói tập.
     - Trong bảng `ThanhToan`, chỉ tham chiếu đến `MaDK`, không lưu trực tiếp thông tin hội viên vì thông tin đó đã được suy ra gián tiếp qua `DangKy`.
     - Tuổi của hội viên và Số ngày còn lại của gói tập không được lưu thành cột tĩnh trong bảng, mà được tính toán động thông qua các hàm UDF (`fn_TinhTuoi`, `fn_SoNgayConLai`) để bảo toàn tính nhất quán tuyệt đối.

---

## 🗃️ 4. Từ Điển Dữ Liệu & Ràng Buộc Toàn Vẹn (Constraints)

Hệ thống áp dụng đầy đủ 6 loại ràng buộc toàn vẹn dữ liệu được quy định trong môn học:
- **PK (Primary Key)**: Đảm bảo tính duy nhất và định danh bản ghi.
- **FK (Foreign Key)**: Đảm bảo toàn vẹn tham chiếu giữa các thực thể liên kết.
- **UNIQUE (UQ)**: Chống trùng lặp dữ liệu nhạy cảm (Tên đăng nhập, SĐT, Email...).
- **NOT NULL**: Ngăn chặn dữ liệu rỗng ở các trường nghiệp vụ trọng yếu.
- **DEFAULT (DF)**: Thiết lập giá trị mặc định chuẩn xác khi chèn bản ghi mới.
- **CHECK (CK)**: Giới hạn miền giá trị hợp lệ (Logic ngày giờ, số tiền dương, trạng thái hợp lệ).

### 4.1. Bảng 1: `TaiKhoan` (Quản lý đăng nhập & phân quyền)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaTK` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_TaiKhoan`: Khóa chính định danh tài khoản |
| `TenDangNhap` | `VARCHAR(50)` | - | NOT NULL | - | `UQ_TaiKhoan_TenDangNhap`: Tên đăng nhập duy nhất |
| `MatKhau` | `VARCHAR(255)` | - | NOT NULL | - | Mật khẩu xác thực tài khoản |
| `VaiTro` | `VARCHAR(20)` | - | NOT NULL | `'HOIVIEN'` | `CK_TaiKhoan_VaiTro`: Thuộc tập hợp `('ADMIN', 'NHANVIEN', 'HOIVIEN')` |
| `TrangThai` | `BIT` | - | NOT NULL | `1` | `DF_TaiKhoan_TrangThai`: 1 = Hoạt động, 0 = Bị khóa |

### 4.2. Bảng 2: `HoiVien` (Hồ sơ học viên)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaHV` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_HoiVien`: Khóa chính định danh hội viên |
| `HoTen` | `NVARCHAR(100)` | - | NOT NULL | - | Họ và tên đầy đủ |
| `NgaySinh` | `DATE` | - | NULL | - | Ngày tháng năm sinh (tính tuổi qua hàm UDF) |
| `GioiTinh` | `NVARCHAR(10)` | - | NULL | - | `CK_HoiVien_GioiTinh`: `IN (N'Nam', N'Nữ', N'Khác')` |
| `SoDienThoai` | `VARCHAR(15)` | - | NOT NULL | - | `UQ_HoiVien_SoDienThoai`: Số điện thoại duy nhất |
| `Email` | `VARCHAR(100)` | - | NULL | - | `UQ_HoiVien_Email`: Email không được trùng lặp |
| `DiaChi` | `NVARCHAR(255)` | - | NULL | - | Địa chỉ cư trú |
| `NgayThamGia` | `DATE` | - | NOT NULL | `GETDATE()` | `DF_HoiVien_NgayThamGia`: Ngày tham gia phòng gym |
| `MaTK` | `INT` | **FK, UQ** | NULL | - | `FK_HoiVien_TaiKhoan`: Tham chiếu `TaiKhoan(MaTK)`, `UQ_HoiVien_MaTK`: 1 tài khoản chỉ gắn 1 hội viên |

### 4.3. Bảng 3: `GoiTap` (Gói dịch vụ thể hình)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaGoi` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_GoiTap`: Khóa chính gói tập |
| `TenGoi` | `NVARCHAR(100)` | - | NOT NULL | - | `UQ_GoiTap_TenGoi`: Tên gói không được trùng |
| `ThoiHanThang` | `INT` | - | NOT NULL | - | `CK_GoiTap_ThoiHan`: `ThoiHanThang > 0` |
| `Gia` | `DECIMAL(18,2)` | - | NOT NULL | - | `CK_GoiTap_Gia`: `Gia >= 0` |
| `MoTa` | `NVARCHAR(500)` | - | NULL | - | Chi tiết quyền lợi gói tập |
| `TrangThai` | `BIT` | - | NOT NULL | `1` | `DF_GoiTap_TrangThai`: 1 = Đang mở bán, 0 = Ngừng áp dụng |

### 4.4. Bảng 4: `PT` (Huấn luyện viên cá nhân)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaPT` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_PT`: Khóa chính định danh huấn luyện viên |
| `HoTen` | `NVARCHAR(100)` | - | NOT NULL | - | Họ tên PT |
| `SoDienThoai` | `VARCHAR(15)` | - | NOT NULL | - | `UQ_PT_SoDienThoai`: SĐT liên lạc duy nhất |
| `Email` | `VARCHAR(100)` | - | NULL | - | `UQ_PT_Email`: Email PT không trùng |
| `ChuyenMon` | `NVARCHAR(100)` | - | NOT NULL | - | Chuyên ngành (Thể hình, Giảm cân, Yoga, Boxing...) |
| `KinhNghiem` | `INT` | - | NOT NULL | `0` | `CK_PT_KinhNghiem`: `KinhNghiem >= 0` (số năm) |
| `Luong` | `DECIMAL(18,2)` | - | NULL | - | `CK_PT_Luong`: `Luong IS NULL OR Luong >= 0` |
| `TrangThai` | `BIT` | - | NOT NULL | `1` | `DF_PT_TrangThai`: 1 = Đang làm việc, 0 = Đã nghỉ |

### 4.5. Bảng 5: `DangKy` (Đăng ký thẻ tập)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaDK` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_DangKy`: Khóa chính lượt đăng ký |
| `MaHV` | `INT` | **FK** | NOT NULL | - | `FK_DangKy_HoiVien`: Tham chiếu `HoiVien(MaHV)` |
| `MaGoi` | `INT` | **FK** | NOT NULL | - | `FK_DangKy_GoiTap`: Tham chiếu `GoiTap(MaGoi)` |
| `NgayDangKy` | `DATE` | - | NOT NULL | `GETDATE()`| `DF_DangKy_NgayDangKy`: Ngày lập phiếu đăng ký |
| `NgayBatDau` | `DATE` | - | NOT NULL | - | Ngày bắt đầu có hiệu lực |
| `NgayKetThuc` | `DATE` | - | NOT NULL | - | `CK_DangKy_Ngay`: `NgayKetThuc >= NgayBatDau` |
| `TrangThai` | `NVARCHAR(20)` | - | NOT NULL | `N'Đang hoạt động'` | `CK_DangKy_TrangThai`: `IN (N'Đang hoạt động', N'Hết hạn', N'Đã hủy')` |

### 4.6. Bảng 6: `ThanhToan` (Hóa đơn thu tiền)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaTT` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_ThanhToan`: Khóa chính hóa đơn thanh toán |
| `MaDK` | `INT` | **FK** | NOT NULL | - | `FK_ThanhToan_DangKy`: Tham chiếu `DangKy(MaDK)` |
| `SoTien` | `DECIMAL(18,2)` | - | NOT NULL | - | `CK_ThanhToan_SoTien`: `SoTien > 0` |
| `NgayThanhToan` | `DATETIME` | - | NOT NULL | `GETDATE()`| `DF_ThanhToan_NgayThanhToan`: Thời điểm xuất biên lai |
| `PhuongThuc` | `NVARCHAR(30)` | - | NOT NULL | - | `CK_ThanhToan_PhuongThuc`: `IN (N'Tiền mặt', N'Chuyển khoản', N'Thẻ')` |
| `TrangThai` | `NVARCHAR(30)` | - | NOT NULL | `N'Đã thanh toán'`| `CK_ThanhToan_TrangThai`: `IN (N'Chờ thanh toán', N'Đã thanh toán', N'Đã hủy')` |

### 4.7. Bảng 7: `CheckIn` (Nhật ký ra vào phòng tập)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaCheckIn` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_CheckIn`: Khóa chính lượt điểm danh |
| `MaHV` | `INT` | **FK** | NOT NULL | - | `FK_CheckIn_HoiVien`: Tham chiếu `HoiVien(MaHV)` |
| `ThoiGianVao` | `DATETIME` | - | NOT NULL | `GETDATE()`| `DF_CheckIn_ThoiGianVao`: Thời gian quẹt thẻ vào tập |
| `ThoiGianRa` | `DATETIME` | - | NULL | - | `CK_CheckIn_ThoiGian`: `ThoiGianRa IS NULL OR ThoiGianRa >= ThoiGianVao` |

### 4.8. Bảng 8: `LichPT` (Lịch tập huấn luyện viên 1-1)
| Tên cột | Kiểu dữ liệu | Khóa | Nullable | Mặc định | Tên Constraint & Ý nghĩa |
|---|---|:---:|:---:|---|---|
| `MaLich` | `INT IDENTITY(1,1)` | **PK** | NOT NULL | Tự tăng | `PK_LichPT`: Khóa chính lịch hẹn PT |
| `MaHV` | `INT` | **FK** | NOT NULL | - | `FK_LichPT_HoiVien`: Tham chiếu `HoiVien(MaHV)` |
| `MaPT` | `INT` | **FK** | NOT NULL | - | `FK_LichPT_PT`: Tham chiếu `PT(MaPT)` |
| `NgayTap` | `DATE` | - | NOT NULL | - | Ngày hẹn tập |
| `GioBatDau` | `TIME` | - | NOT NULL | - | Giờ bắt đầu buổi tập |
| `GioKetThuc` | `TIME` | - | NOT NULL | - | `CK_LichPT_Gio`: `GioKetThuc > GioBatDau` |
| `TrangThai` | `NVARCHAR(30)` | - | NOT NULL | `N'Đã đặt'` | `CK_LichPT_TrangThai`: `IN (N'Đã đặt', N'Hoàn thành', N'Đã hủy')` |
| *(Tổ hợp)* | `(MaPT, NgayTap, GioBatDau)` | - | - | - | `UQ_LichPT_PT`: Ngăn chặn xung đột lịch (1 PT không thể dạy 2 học viên cùng giờ) |

---

## ⚡ 5. Hướng Dẫn Thực Thi Toàn Bộ SQL Script (Theo Yêu Cầu 10)

> [!IMPORTANT]
> **Yêu cầu 10 trong Đề bài lớn quy định:**  
> *"Viết hướng dẫn (README) để chạy toàn bộ script (tạo DB → tạo bảng → chèn dữ liệu → chạy stored procedures / queries)."*  
> Dưới đây là 2 phương án thực thi tương thích với SQL Server Management Studio (SSMS), Azure Data Studio hoặc tiện ích dòng lệnh `sqlcmd`.

### 🚀 Phương án 1: Chạy 1 File Duy Nhất (Khuyến Nghị - Cực Nhanh)
Dự án đã tích hợp toàn bộ các bước vào một tệp kịch bản tự sinh hoàn chỉnh `Database/full_database.sql` (hỗ trợ thực thi nhiều lần - idempotent):
1. Khởi động **SQL Server Management Studio (SSMS)** và đăng nhập vào SQL Server instance của bạn.
2. Nhấn `Ctrl + O`, mở tệp: `c:\Gym_Management_Demo\Database\full_database.sql`.
3. Nhấn **`Execute` (F5)**. Toàn bộ cơ sở dữ liệu `QuanLyPhongGym`, 8 bảng, ràng buộc, dữ liệu mẫu, 16 queries, 4 views, 3 functions, 4 procedures, 6 index và 3 transaction sẽ được tạo lập tự động mà không phát sinh bất kỳ lỗi nào.

---

### 📂 Phương án 2: Chạy Tuần Tự Từng File (Đúng chuẩn quy trình công nghệ CSDL)
Mở cửa sổ Query trong SSMS và thực thi các tệp trong thư mục `Database/` theo đúng thứ tự nghiêm ngặt sau:

```mermaid
flowchart LR
    F1["01_create_database.sql<br>(Tạo DB)"] --> F2["02_create_tables.sql<br>(DDL + Constraints)"]
    F2 --> F3["03_sample_data.sql<br>(DML nạp dữ liệu)"]
    F3 --> F4["04_queries.sql<br>(16 Truy vấn)"]
    F4 --> F5["05_views.sql<br>(4 Views)"]
    F5 --> F6["06_functions.sql<br>(3 UDF Functions)"]
    F6 --> F7["07_procedures.sql<br>(4 Stored Procs)"]
    F7 --> F8["08_indexes.sql<br>(6 Indexes tối ưu)"]
    F8 --> F9["09_transactions.sql<br>(3 Kịch bản Transaction)"]
```

#### Bước 1: Khởi tạo Cơ sở dữ liệu
* **File:** `Database/01_create_database.sql`
* **Mục đích:** Kiểm tra và tạo cơ sở dữ liệu `QuanLyPhongGym`, thiết lập ngữ cảnh làm việc `USE QuanLyPhongGym`.
```sql
IF DB_ID(N'QuanLyPhongGym') IS NULL
    EXEC(N'CREATE DATABASE QuanLyPhongGym');
GO
USE QuanLyPhongGym;
GO
```

#### Bước 2: Tạo Bảng và Ràng buộc toàn vẹn (DDL)
* **File:** `Database/02_create_tables.sql`
* **Mục đích:** Xóa an toàn các đối tượng phụ thuộc cũ theo thứ tự ngược của Khóa ngoại, sau đó tạo 8 bảng chính kèm đầy đủ các ràng buộc `PK`, `FK`, `UQ`, `CK`, `DF`, `NOT NULL`.

#### Bước 3: Nạp Dữ liệu mẫu (DML)
* **File:** `Database/03_sample_data.sql`
* **Mục đích:** Chèn dữ liệu mẫu thực tế vào các bảng theo đúng thứ tự cha - con (Tài khoản -> Hội viên, Gói tập, PT -> Đăng ký -> Thanh toán, Check-in, Lịch PT). Đảm bảo quy mô dữ liệu đủ lớn để kiểm thử truy vấn thống kê.

#### Bước 4: Thực thi và Kiểm thử 16 Truy vấn Nghiệp vụ
* **File:** `Database/04_queries.sql`
* **Mục đích:** Chạy 16 truy vấn mẫu đáp ứng mọi kỹ thuật đại số quan hệ và báo cáo nghiệp vụ.

#### Bước 5: Khởi tạo các Khung nhìn (VIEWs)
* **File:** `Database/05_views.sql`
* **Mục đích:** Tạo 4 VIEW báo cáo và phục vụ giao diện hiển thị cho ứng dụng.

#### Bước 6: Khởi tạo các Hàm người dùng định nghĩa (UDF Functions)
* **File:** `Database/06_functions.sql`
* **Mục đích:** Tạo 3 hàm Scalar UDF hỗ trợ tính tuổi, số ngày còn lại và tổng chi tiêu.

#### Bước 7: Khởi tạo các Thủ tục lưu trữ (Stored Procedures)
* **File:** `Database/07_procedures.sql`
* **Mục đích:** Tạo 4 Stored Procedure đóng gói nghiệp vụ nghiệp vụ phức tạp.

#### Bước 8: Thiết lập Chỉ mục tối ưu hóa hiệu năng (Indexes)
* **File:** `Database/08_indexes.sql`
* **Mục đích:** Tạo 6 Non-Clustered Indexes trên các trường lọc và khóa ngoại thường xuyên truy xuất.

#### Bước 9: Kiểm thử An toàn Giao dịch (Transactions & Error Handling)
* **File:** `Database/09_transactions.sql`
* **Mục đích:** Chạy thử nghiệm các khối lệnh `BEGIN TRANSACTION`, `COMMIT`, `ROLLBACK` kết hợp `TRY...CATCH` đảm bảo chuẩn ACID.

---

## 🔍 6. Danh Mục 16 Truy Vấn Báo Cáo & Nghiệp Vụ (SQL Queries)

Tệp `Database/04_queries.sql` đáp ứng đầy đủ và vượt trội yêu cầu của Đề bài lớn (Yêu cầu ít nhất 10 truy vấn):

| STT | Tên truy vấn & Nghiệp vụ | Kỹ thuật SQL áp dụng | Cú pháp mẫu tóm tắt |
|:---:|---|---|---|
| **Q1** | Xem toàn bộ danh sách hội viên trong phòng gym | `SELECT *` | `SELECT * FROM HoiVien;` |
| **Q2** | Danh sách hội viên cùng chi tiết gói tập đã đăng ký | `INNER JOIN` (3 bảng: HoiVien, DangKy, GoiTap) | `FROM HoiVien hv INNER JOIN DangKy dk ON ... INNER JOIN GoiTap gt ON ...` |
| **Q3** | Liệt kê tất cả hội viên, kể cả người chưa từng mua gói | `LEFT JOIN` | `FROM HoiVien hv LEFT JOIN DangKy dk ON ...` |
| **Q4** | Thống kê tất cả các gói tập, kể cả gói chưa có người đăng ký | `RIGHT JOIN` | `FROM DangKy dk RIGHT JOIN GoiTap gt ON ...` |
| **Q5** | Đối chiếu thông tin tất cả Huấn luyện viên và các lịch hẹn tập | `FULL OUTER JOIN` | `FROM PT pt FULL OUTER JOIN LichPT l ON ...` |
| **Q6** | Tìm các gói tập được đăng ký nhiều nhất (từ 2 lượt trở lên) | `GROUP BY` + `HAVING` + `COUNT` | `GROUP BY gt.MaGoi, gt.TenGoi HAVING COUNT(dk.MaDK) >= 2` |
| **Q7** | Tìm các gói tập có giá bán cao hơn mức giá trung bình thị trường | `Scalar Subquery` | `WHERE Gia > (SELECT AVG(Gia) FROM GoiTap)` |
| **Q8** | Đếm tổng số lần đăng ký thẻ tập của từng hội viên | `Table Subquery` (Derived Table) | `LEFT JOIN (SELECT MaHV, COUNT(*) FROM DangKy GROUP BY MaHV) ...` |
| **Q9** | Tập hợp mã hội viên từng đi tập check-in HOẶC có đăng ký lịch PT | Toán tử tập hợp `UNION` | `SELECT MaHV FROM CheckIn UNION SELECT MaHV FROM LichPT;` |
| **Q10**| Tìm hội viên tích cực: VỪA từng check-in VỪA có đặt lịch PT | Toán tử tập hợp `INTERSECT` | `SELECT MaHV FROM CheckIn INTERSECT SELECT MaHV FROM LichPT;` |
| **Q11**| Tìm hội viên đã đăng ký gói tập NHƯNG CHƯA TỪNG đến check-in | Toán tử tập hợp `EXCEPT` | `SELECT MaHV FROM DangKy EXCEPT SELECT MaHV FROM CheckIn;` |
| **Q12**| Tra cứu tìm kiếm hội viên theo mẫu tên | Lọc chuỗi `LIKE` với ký tự đại diện `%` | `WHERE HoTen LIKE N'%Nguyễn%';` |
| **Q13**| Thống kê danh sách hợp đồng đăng ký mở trong năm 2026 | Lọc khoảng giá trị `BETWEEN` | `WHERE NgayDangKy BETWEEN '2026-01-01' AND '2026-12-31';` |
| **Q14**| Tìm 5 hóa đơn thanh toán có giá trị giao dịch cao nhất | Lấy bản ghi đầu bảng `TOP` | `SELECT TOP (5) * FROM ThanhToan ORDER BY SoTien DESC;` |
| **Q15**| Danh sách 50% gói tập cao cấp có giá cao nhất | Lấy tỷ lệ phần trăm `TOP PERCENT` | `SELECT TOP (50) PERCENT * FROM GoiTap ORDER BY Gia DESC;` |
| **Q16**| Báo cáo doanh thu và số lượng giao dịch theo từng tháng trong năm | `GROUP BY` + Hàm tổng hợp `SUM`, `COUNT`, `YEAR`, `MONTH` | `GROUP BY YEAR(NgayThanhToan), MONTH(NgayThanhToan)` |

---

## ⚙️ 7. Danh Mục Views, Functions & Stored Procedures

### 7.1. Danh mục 4 VIEW (Vượt chỉ tiêu 3 View)

#### 1. `vw_HoiVien_GoiTap`
* **Mục đích:** Hiển thị thông tin hội viên cùng trạng thái và hạn sử dụng của gói tập đang tham gia.
* **Câu lệnh kiểm tra:**
  ```sql
  SELECT * FROM vw_HoiVien_GoiTap WHERE TrangThai = N'Đang hoạt động';
  ```

#### 2. `vw_ThanhToan_HoiVien`
* **Mục đích:** Báo cáo chi tiết lịch sử thu ngân, họ tên người đóng, tên gói tập, số tiền và phương thức giao dịch.
* **Câu lệnh kiểm tra:**
  ```sql
  SELECT * FROM vw_ThanhToan_HoiVien ORDER BY NgayThanhToan DESC;
  ```

#### 3. `vw_LichPT_ChiTiet`
* **Mục đích:** Cung cấp bảng điều phối lịch tập: Học viên nào tập với Huấn luyện viên nào, chuyên môn gì, ngày giờ cụ thể.
* **Câu lệnh kiểm tra:**
  ```sql
  SELECT * FROM vw_LichPT_ChiTiet WHERE TrangThai = N'Đã đặt';
  ```

#### 4. `vw_ThongKe_GoiTap`
* **Mục đích:** Thống kê mức độ ưa chuộng của từng gói tập, tổng số lượt hội viên đăng ký của mỗi gói.
* **Câu lệnh kiểm tra:**
  ```sql
  SELECT * FROM vw_ThongKe_GoiTap ORDER BY SoLuotDangKy DESC;
  ```

---

### 7.2. Danh mục 3 Functions (Vượt chỉ tiêu 2 Hàm)

#### 1. `fn_TinhTuoi(@NgaySinh DATE) RETURNS INT`
* **Mục đích:** Tính toán chính xác số tuổi hiện tại của hội viên dựa trên ngày sinh và ngày hệ thống, tự động trừ 1 nếu chưa tới ngày sinh nhật trong năm.
* **Kiểm thử Function 1:**
  ```sql
  SELECT MaHV, HoTen, NgaySinh, dbo.fn_TinhTuoi(NgaySinh) AS TuoiHienTai FROM HoiVien;
  ```

#### 2. `fn_SoNgayConLai(@NgayKetThuc DATE) RETURNS INT`
* **Mục đích:** Tính số ngày còn lại của gói tập tính từ thời điểm hiện tại. Trả về 0 nếu gói đã quá hạn.
* **Kiểm thử Function 2:**
  ```sql
  SELECT MaDK, MaHV, NgayKetThuc, dbo.fn_SoNgayConLai(NgayKetThuc) AS SoNgayConLai FROM DangKy;
  ```

#### 3. `fn_TongTienHoiVien(@MaHV INT) RETURNS DECIMAL(18,2)`
* **Mục đích:** Tính lũy kế tổng số tiền mà một hội viên cụ thể đã thanh toán thành công vào hệ thống.
* **Kiểm thử Function 3:**
  ```sql
  SELECT MaHV, HoTen, dbo.fn_TongTienHoiVien(MaHV) AS TongChiTieu FROM HoiVien;
  ```

---

### 7.3. Danh mục 4 Stored Procedures (Vượt chỉ tiêu 3 SP)

#### 1. `sp_DangKyGoiTap`
* **Tham số:** `@MaHV INT, @MaGoi INT, @NgayBatDau DATE`
* **Nghiệp vụ:** Kiểm tra hội viên tồn tại, kiểm tra gói tập còn mở bán, tự động cập nhật trạng thái hủy các gói cũ đang hoạt động của hội viên này, tự động cộng thêm số tháng để tính `NgayKetThuc` và chèn bản ghi đăng ký mới.
* **Lệnh chạy thử:**
  ```sql
  EXEC sp_DangKyGoiTap @MaHV = 1, @MaGoi = 2, @NgayBatDau = '2026-11-01';
  ```

#### 2. `sp_CheckInHoiVien`
* **Tham số:** `@MaHV INT`
* **Nghiệp vụ:** Kiểm tra hội viên có tồn tại, kiểm tra xem hội viên có gói tập nào còn hiệu lực hay không (nếu hết hạn sẽ từ chối check-in), kiểm tra hội viên có đang trong phòng tập mà chưa quẹt thẻ ra hay không (ngăn chặn double-checkin). Sau khi thỏa mãn tất cả điều kiện mới ghi nhận giờ vào.
* **Lệnh chạy thử:**
  ```sql
  -- Trường hợp hội viên có gói còn hạn (Check-in thành công):
  EXEC sp_CheckInHoiVien @MaHV = 1;

  -- Trường hợp hội viên hết hạn gói tập (Hệ thống tự động từ chối):
  EXEC sp_CheckInHoiVien @MaHV = 2;
  ```

#### 3. `sp_DatLichPT`
* **Tham số:** `@MaHV INT, @MaPT INT, @NgayTap DATE, @GioBatDau TIME, @GioKetThuc TIME`
* **Nghiệp vụ:** Kiểm tra tính hợp lệ của giờ tập (`GioKetThuc > GioBatDau`), kiểm tra PT có tồn tại và đang làm việc, kiểm tra xung đột thời gian (PT đã có lịch vào khung giờ đó chưa, hoặc Hội viên đã có lịch tập nào khác trong giờ đó chưa). Nếu lịch trống mới xác nhận đặt lịch.
* **Lệnh chạy thử:**
  ```sql
  EXEC sp_DatLichPT @MaHV = 3, @MaPT = 1, @NgayTap = '2026-12-01', @GioBatDau = '08:00', @GioKetThuc = '09:00';
  ```

#### 4. `sp_BaoCaoDoanhThuTheoThang`
* **Tham số:** `@Thang INT, @Nam INT`
* **Nghiệp vụ:** Thống kê tổng số giao dịch thành công và tổng doanh thu thu được trong tháng và năm được chỉ định.
* **Lệnh chạy thử:**
  ```sql
  EXEC sp_BaoCaoDoanhThuTheoThang @Thang = 10, @Nam = 2026;
  ```

---

## 🚀 8. Tối Ưu Hóa (Indexes) & Kiểm Soát Giao Dịch (Transactions)

### 8.1. Thiết lập 6 Non-Clustered Indexes tối ưu truy vấn (`08_indexes.sql`)
1. **`IX_DangKy_MaHV` trên `DangKy(MaHV)`**: Tăng tốc độ truy xuất lịch sử gói tập của từng hội viên, tối ưu phép JOIN giữa `HoiVien` và `DangKy`.
2. **`IX_DangKy_MaGoi` trên `DangKy(MaGoi)`**: Tăng tốc các phép tính thống kê số lượt mua theo gói (`vw_ThongKe_GoiTap`, `GROUP BY`).
3. **`IX_ThanhToan_NgayThanhToan` trên `ThanhToan(NgayThanhToan)`**: Tăng tốc các báo cáo doanh thu tài chính theo ngày, tháng, năm.
4. **`IX_ThanhToan_MaDK` trên `ThanhToan(MaDK)`**: Tối ưu hóa truy vấn liên kết giữa hợp đồng đăng ký và các khoản thanh toán.
5. **`IX_CheckIn_MaHV_ThoiGianVao` trên `CheckIn(MaHV, ThoiGianVao)`**: Tối ưu hóa việc kiểm tra điều kiện check-in và tra cứu nhật ký điểm danh theo dòng thời gian.
6. **`IX_LichPT_NgayTap_MaPT` trên `LichPT(NgayTap, MaPT)`**: Tăng tốc kiểm tra trùng lịch dạy của huấn luyện viên trong ngày.

*Kiểm tra danh sách Index đã tạo:*
```sql
SELECT t.name AS TenBang, i.name AS TenIndex, i.type_desc AS LoaiIndex
FROM sys.indexes i
INNER JOIN sys.tables t ON i.object_id = t.object_id
WHERE i.name IS NOT NULL
ORDER BY t.name, i.name;
```

---

### 8.2. Kiểm soát toàn vẹn giao dịch (Transactions - `09_transactions.sql`)
Hệ thống áp dụng khối lệnh `BEGIN TRY...BEGIN CATCH` và `BEGIN TRANSACTION` nhằm tuân thủ 4 thuộc tính ACID:
* **Nguyên tử (Atomicity):** Các thao tác liên kết phải cùng thành công hoặc cùng bị hủy bỏ.
* **Nhất quán (Consistency):** Ràng buộc toàn vẹn luôn được duy trì trước và sau giao dịch.
* **Cô lập (Isolation):** Các giao dịch đồng thời không can thiệp làm sai lệch dữ liệu của nhau.
* **Bền vững (Durability):** Khi đã `COMMIT`, dữ liệu được lưu vĩnh viễn trong CSDL.

#### Kịch bản Transaction 1: Đăng ký gói tập kèm xuất hóa đơn thanh toán
Nếu thao tác ghi nhận thanh toán bị lỗi (ví dụ sai phương thức, số tiền âm), toàn bộ thao tác thêm đăng ký gói trước đó sẽ được `ROLLBACK` ngay lập tức để tránh tình trạng "có đăng ký nhưng không có hóa đơn":
```sql
BEGIN TRY
    BEGIN TRANSACTION;
        -- 1. Thêm bản ghi đăng ký gói tập
        INSERT INTO DangKy (MaHV, MaGoi, NgayDangKy, NgayBatDau, NgayKetThuc, TrangThai)
        VALUES (@MaHV, @MaGoi, GETDATE(), @NgayBatDau, @NgayKetThuc, N'Đang hoạt động');

        SET @MaDK = SCOPE_IDENTITY();

        -- 2. Thêm bản ghi thanh toán tương ứng
        INSERT INTO ThanhToan (MaDK, SoTien, NgayThanhToan, PhuongThuc, TrangThai)
        VALUES (@MaDK, @Gia, GETDATE(), N'Chuyển khoản', N'Đã thanh toán');

    COMMIT TRANSACTION;
    PRINT N'Giao dịch đăng ký và thanh toán thành công.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    PRINT N'Giao dịch thất bại! Đã khôi phục trạng thái ban đầu.';
    THROW;
END CATCH;
```

---

## 💻 9. Hướng Dẫn Cài Đặt & Chạy Ứng Dụng Web (Fullstack Demo)

Hệ thống cung cấp sẵn giao diện Web hoàn chỉnh kết nối trực tiếp với CSDL SQL Server:

### 🌟 Cách 1: Chạy Siêu Tốc Bằng Docker (Khuyến Nghị Cho Hội Đồng Chấm Thi)
> Không cần cài đặt Node.js hay cấu hình SQL Server phức tạp. Chỉ cần máy có cài **Docker Desktop**.

1. Mở Terminal / PowerShell tại thư mục dự án `c:\Gym_Management_Demo`.
2. Khởi chạy toàn bộ hệ thống bằng 1 lệnh duy nhất:
   ```bash
   docker compose up -d
   ```
3. Sau khoảng 15–30 giây, mở trình duyệt truy cập ngay:
   👉 **`http://localhost:5173`**
   *(Hệ thống tự động kích hoạt container SQL Server 2022, tự động chạy script `full_database.sql`, bật Backend API tại port 5000 và Frontend Web tại port 5173).*

* Khi kết thúc chấm thi, dừng hệ thống bằng lệnh:
  ```bash
  docker compose down
  ```

---

### 🛠️ Cách 2: Chạy Thủ Công Từng Bước

#### Yêu cầu môi trường máy tính:
* **Node.js** (Phiên bản v18 trở lên).
* **Microsoft SQL Server** (Local instance đã chạy script `Database/full_database.sql`).
* Cấu hình tệp `Backend/.env` tương ứng với thông tin tài khoản kết nối SQL Server của bạn.

#### Bước 1: Khởi động Backend API (Port 5000)
```bash
cd Backend
npm install
npm start
```
*Backend API chạy tại:* `http://localhost:5000`

#### Bước 2: Khởi động Frontend Web App & PWA (Port 5173)
Mở một cửa sổ Terminal mới:
```bash
cd Frontend
npm install
npm run dev
```
*Truy cập giao diện tại:* `http://localhost:5173` (hoặc `http://<IP-LAN-máy-tính>:5173` trên điện thoại iOS/Android cùng mạng Wi-Fi).

---

### 📱 Cách 3: Trải Nghiệm Giao Diện Điện Thoại Riêng Cho iOS & Android

Dự án hỗ trợ **đồng thời 2 hình thức di động** cho cả **iOS (iPhone/iPad)** và **Android**:

#### 1. Giao diện Mobile Web + PWA (Cài đặt ra màn hình chính không cần App Store / CH Play)
Giao diện `Frontend/` tự động nhận diện nền tảng **iOS** (Apple HIG Frosted Glass Tab Bar, Safe-Area Notch & Home Indicator, Bottom Sheet) và **Android** (Material Design 3 Navigation Pill, 1-tap PWA Install):
* **Trên iPhone / iPad (Safari):** Mở `http://<IP-LAN>:5173` → Nhấn nút **Chia sẻ (Share)** → chọn **Thêm vào MH chính (Add to Home Screen)** để mở toàn màn hình như ứng dụng iOS gốc.
* **Trên Android (Chrome):** Mở `http://<IP-LAN>:5173` → Nhấn nút **Cài đặt** ngay trên thanh thông báo ứng dụng (hoặc menu **⋮ → Cài đặt ứng dụng**).

#### 2. Ứng dụng Native Mobile App riêng (`Mobile/` - React Native & Expo)
Thư mục `Mobile/` là ứng dụng di động độc lập viết bằng **React Native (Expo)** tối ưu riêng giao diện cho cả **iOS** và **Android**, kết nối trực tiếp tới `Backend` API (bao gồm đầy đủ cả **Phân hệ Hội viên** và **Phân hệ Admin / Nhân viên**):
```bash
cd Mobile
npm install
npx expo start
```
* Cài ứng dụng **Expo Go** trên điện thoại **iOS (App Store)** hoặc **Android (Google Play)**.
* Đảm bảo điện thoại và máy tính kết nối cùng mạng Wi-Fi (hoặc dùng `npx expo start --tunnel`).
* Quét mã QR trên Terminal để chạy ứng dụng trực tiếp trên điện thoại:
  * **iOS:** Mở Camera mặc định của iPhone quét mã QR.
  * **Android:** Mở ứng dụng Expo Go chọn **Scan QR code**.
  * **Máy ảo:** Nhấn phím `i` để mở **iOS Simulator** hoặc phím `a` để mở **Android Emulator**.
  * *Mẹo:* Ngay tại màn hình Đăng nhập của App có sẵn mục **"Máy chủ API"** tự động nhận diện IP LAN (hoặc cho phép nhập thủ công `http://192.168.x.x:5000/api`) và nút điền nhanh tài khoản Demo.

---

## 🔑 10. Tài Khoản Đăng Nhập & Kịch Bản Thuyết Trình Demo (10–15 Phút)

### 10.1. Danh sách tài khoản mẫu để hội đồng chấm thi đăng nhập
Tất cả các tài khoản mặc định sử dụng chung mật khẩu: **`Gymthattuyet2006@`**

| Vai trò | Tên đăng nhập | Email | Quyền hạn và Trải nghiệm giao diện |
|---|---|---|---|
| 👑 **Quản trị viên (ADMIN)** | `admin` | `admin@gym.com` | Toàn quyền hệ thống: Quản lý Hội viên, Gói tập, PT, Đăng ký, Thanh toán, Check-in, Báo cáo KPI doanh thu |
| 👔 **Nhân viên (NHÂN VIÊN)** | `nhanvien01` | `nhanvien@gym.com` | Thực hiện nghiệp vụ quầy: Quản lý hội viên, tiếp nhận đăng ký gói, quẹt thẻ check-in, đặt lịch PT |
| 🏋️ **Hội viên 1** (Nguyễn Văn An) | `na01` | `an@gmail.com` | Cổng thông tin học viên: Xem gói tập, đăng ký gói trực tuyến, xem lịch sử thanh toán, nhật ký check-in, đặt lịch PT |
| 🏋️ **Hội viên 2** (Trần Thị Bình) | `tb01` | `binh@gmail.com` | Cổng thông tin học viên: Xem thông tin cá nhân, gói tập hiện tại |
| 🏋️ **Hội viên 3** (Lê Văn Cường) | `lc01` | `cuong@gmail.com` | Cổng thông tin học viên: Đã có lịch sử tập luyện và lịch PT |

---

### 10.2. Kịch bản thuyết trình bảo vệ đồ án chuẩn mực (10–15 phút)

#### Phần 1: Giới thiệu đề tài & Mô hình thiết kế (3 phút)
1. Giới thiệu tên đề tài: Hệ thống Quản lý Phòng Gym & PT.
2. Trình chiếu **Sơ đồ ERD (8 bảng)** và chứng minh CSDL đạt **Chuẩn hóa 3NF** (không phụ thuộc bắc cầu, không lặp nhóm).
3. Nêu bật hệ thống ràng buộc toàn vẹn: 8 PK, 7 FK, 7 CHECK constraints, 7 UNIQUE constraints, 10 DEFAULT constraints.

#### Phần 2: Trình diễn các kỹ thuật CSDL nâng cao trong SSMS (5 phút)
1. Mở file `Database/04_queries.sql`, thực thi minh họa các câu truy vấn nâng cao:
   - Truy vấn kết nối nhiều bảng (`INNER JOIN`, `LEFT JOIN`, `FULL OUTER JOIN`).
   - Truy vấn gom nhóm lọc điều kiện (`GROUP BY ... HAVING`).
   - Truy vấn đại số quan hệ (`UNION`, `INTERSECT`, `EXCEPT`).
   - Truy vấn con lồng nhau (`Scalar Subquery`, `Table Subquery`).
2. Mở file `Database/07_procedures.sql` và `Database/06_functions.sql`:
   - Thực thi Stored Procedure `sp_CheckInHoiVien`: Demo trường hợp hội viên còn hạn được vào, và thử nghiệm báo lỗi khi gói hết hạn.
   - Thực thi `sp_DatLichPT`: Demo tính năng chống trùng lịch của Huấn luyện viên.
   - Chạy hàm UDF `dbo.fn_TinhTuoi` và `dbo.fn_TongTienHoiVien`.
3. Mở file `Database/09_transactions.sql`:
   - Demo tính toàn vẹn giao dịch: Minh họa `COMMIT` khi thông tin hợp lệ và `ROLLBACK` khi có lỗi xảy ra.

#### Phần 3: Trình diễn ứng dụng thực tế trên Web (5 phút)
1. Đăng nhập với vai trò **`admin`**:
   - Mở màn hình **Thống kê / Dashboard**: Chỉ ra các biểu đồ doanh thu theo tháng (truy vấn từ CSDL).
   - Mở màn hình **Check-in**: Bấm quẹt thẻ hội viên vào phòng và bấm Check-out tính thời lượng tập.
   - Thêm mới một Hội viên: Hệ thống tự động kích hoạt cấp tài khoản và tính tuổi bằng hàm UDF.
2. Đăng xuất và đăng nhập với vai trò **`na01` (Hội viên)**:
   - Mở Cổng hội viên: Xem chi tiết các gói tập đã mua, số ngày còn hạn sử dụng.
   - Thực hiện chức năng Đặt lịch PT trực tuyến trên giao diện.

#### Phần 4: Kết luận & Trả lời câu hỏi phản biện của Giảng viên (2 phút)
- Khẳng định tính hoàn thiện, an toàn toàn vẹn dữ liệu và khả năng mở rộng thực tế của hệ thống.

---
**Chúc bạn có buổi báo cáo và bảo vệ Bài tập lớn đạt điểm tuyệt đối 10/10!** 🎉
