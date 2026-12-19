use QuanLyPhongGym;
go

-- Xóa các đối tượng cũ (nếu có) theo đúng thứ tự khóa ngoại để chạy lại không bị lỗi
drop procedure if exists sp_BaoCaoDoanhThuTheoThang;
drop procedure if exists sp_DatLichPT;
drop procedure if exists sp_CheckInHoiVien;
drop procedure if exists sp_DangKyGoiTap;
go

drop function if exists fn_TongTienHoiVien;
drop function if exists fn_SoNgayConLai;
drop function if exists fn_TinhTuoi;
go

drop view if exists vw_ThongKe_GoiTap;
drop view if exists vw_LichPT_ChiTiet;
drop view if exists vw_ThanhToan_HoiVien;
drop view if exists vw_HoiVien_GoiTap;
go

drop table if exists LichPT;
drop table if exists CheckIn;
drop table if exists ThanhToan;
drop table if exists DangKy;
drop table if exists PT;
drop table if exists GoiTap;
drop table if exists HoiVien;
drop table if exists TaiKhoan;
go

-- Tạo Bảng
-- 1. BẢNG TÀI KHOẢN
create table TaiKhoan (
    MaTK int identity(1,1) not null,
    TenDangNhap varchar(50) not null,
    MatKhau varchar(255) not null,
    VaiTro varchar(20) not null constraint DF_TaiKhoan_VaiTro default 'HOIVIEN',
    TrangThai bit not null constraint DF_TaiKhoan_TrangThai default 1,
    constraint UQ_TaiKhoan_TenDangNhap unique (TenDangNhap),
    constraint PK_TaiKhoan primary key (MaTK),
    constraint CK_TaiKhoan_VaiTro
        check (VaiTro in ('ADMIN', 'NHANVIEN', 'HOIVIEN'))
);
go

-- 2. BẢNG HỘI VIÊN
create table HoiVien (
    MaHV int identity(1,1) not null,
    HoTen nvarchar(100) not null,
    NgaySinh date,
    GioiTinh nvarchar(10),
    SoDienThoai varchar(15) not null,
    Email varchar(100) null,
    DiaChi nvarchar(255),
    NgayThamGia date not null constraint DF_HoiVien_NgayThamGia default getdate(),
    MaTK int null,
    constraint PK_HoiVien primary key (MaHV),
    constraint UQ_HoiVien_SoDienThoai unique (SoDienThoai),
    constraint CK_HoiVien_GioiTinh
        check (GioiTinh in (N'Nam', N'Nữ', N'Khác')),
    constraint FK_HoiVien_TaiKhoan
        foreign key (MaTK) references TaiKhoan(MaTK)
);
go

-- Filtered Unique Index cho các cột cho phép NULL (chuẩn SQL Server để cho phép nhiều bản ghi NULL)
create unique index UQ_HoiVien_Email on HoiVien(Email) where Email is not null;
create unique index UQ_HoiVien_MaTK on HoiVien(MaTK) where MaTK is not null;
go

-- 3. BẢNG GÓI TẬP
create table GoiTap (
    MaGoi int identity(1,1) not null,
    TenGoi nvarchar(100) not null,
    ThoiHanThang int not null,
    Gia decimal(18,2) not null,
    MoTa nvarchar(500),
    TrangThai bit not null constraint DF_GoiTap_TrangThai default 1,
    constraint UQ_GoiTap_TenGoi unique (TenGoi),
    constraint PK_GoiTap primary key (MaGoi),
    constraint CK_GoiTap_ThoiHan
        check (ThoiHanThang > 0),
    constraint CK_GoiTap_Gia
        check (Gia >= 0)
);
go

-- 4. BẢNG PT
create table PT (
    MaPT int identity(1,1) not null,
    HoTen nvarchar(100) not null,
    SoDienThoai varchar(15) not null,
    Email varchar(100) null,
    ChuyenMon nvarchar(100) not null,
    KinhNghiem int not null constraint DF_PT_KinhNghiem default 0,
    Luong decimal(18,2),
    TrangThai bit not null constraint DF_PT_TrangThai default 1,
    constraint PK_PT primary key (MaPT),
    constraint UQ_PT_SoDienThoai unique (SoDienThoai),
    constraint CK_PT_KinhNghiem
        check (KinhNghiem >= 0),
    constraint CK_PT_Luong
        check (Luong is null or Luong >= 0)
);
go

create unique index UQ_PT_Email on PT(Email) where Email is not null;
go

-- 5. BẢNG ĐĂNG KÝ GÓI TẬP
create table DangKy (
    MaDK int identity(1,1) not null,
    MaHV int not null,
    MaGoi int not null,
    NgayDangKy date not null constraint DF_DangKy_NgayDangKy default getdate(),
    NgayBatDau date not null,
    NgayKetThuc date not null,
    TrangThai nvarchar(20) not null constraint DF_DangKy_TrangThai default N'Đang hoạt động',
    constraint PK_DangKy primary key (MaDK),
    constraint FK_DangKy_HoiVien
        foreign key (MaHV) references HoiVien(MaHV),
    constraint FK_DangKy_GoiTap
        foreign key (MaGoi) references GoiTap(MaGoi),
    constraint CK_DangKy_Ngay
        check (NgayKetThuc >= NgayBatDau),
    constraint CK_DangKy_TrangThai
        check (TrangThai in (
            N'Đang hoạt động',
            N'Hết hạn',
            N'Đã hủy'
        ))
);
go

-- 6. BẢNG THANH TOÁN
create table ThanhToan (
    MaTT int identity(1,1) not null,
    MaDK int not null,
    SoTien decimal(18,2) not null,
    NgayThanhToan datetime not null constraint DF_ThanhToan_NgayThanhToan default getdate(),
    PhuongThuc nvarchar(30) not null,
    TrangThai nvarchar(30) not null constraint DF_ThanhToan_TrangThai default N'Đã thanh toán',
    constraint PK_ThanhToan primary key (MaTT),
    constraint FK_ThanhToan_DangKy
        foreign key (MaDK) references DangKy(MaDK),
    constraint CK_ThanhToan_SoTien
        check (SoTien > 0),
    constraint CK_ThanhToan_PhuongThuc
        check (PhuongThuc in (
            N'Tiền mặt',
            N'Chuyển khoản',
            N'Thẻ'
        )),
    constraint CK_ThanhToan_TrangThai
        check (TrangThai in (
            N'Chờ thanh toán',
            N'Đã thanh toán',
            N'Đã hủy'
        ))
);
go

-- 7. BẢNG CHECK-IN
create table CheckIn (
    MaCheckIn int identity(1,1) not null,
    MaHV int not null,
    ThoiGianVao datetime not null constraint DF_CheckIn_ThoiGianVao default getdate(),
    ThoiGianRa datetime,
    constraint PK_CheckIn primary key (MaCheckIn),
    constraint FK_CheckIn_HoiVien
        foreign key (MaHV) references HoiVien(MaHV),
    constraint CK_CheckIn_ThoiGian
        check (
            ThoiGianRa is null
            or ThoiGianRa >= ThoiGianVao
        )
);
go

-- 8. BẢNG LỊCH PT
create table LichPT (
    MaLich int identity(1,1) not null,
    MaHV int not null,
    MaPT int not null,
    NgayTap date not null,
    GioBatDau time not null,
    GioKetThuc time not null,
    TrangThai nvarchar(30) not null constraint DF_LichPT_TrangThai default N'Đã đặt',
    constraint PK_LichPT primary key (MaLich),
    constraint FK_LichPT_HoiVien
        foreign key (MaHV) references HoiVien(MaHV),
    constraint FK_LichPT_PT
        foreign key (MaPT) references PT(MaPT),
    constraint CK_LichPT_Gio
        check (GioKetThuc > GioBatDau),
    constraint CK_LichPT_TrangThai
        check (TrangThai in (
            N'Đã đặt',
            N'Hoàn thành',
            N'Đã hủy'
        ))
);
go

-- Chống trùng lịch dạy của PT nhưng vẫn cho phép đặt lại khung giờ đã hủy
create unique index UQ_LichPT_PT
    on LichPT(MaPT, NgayTap, GioBatDau)
    where TrangThai <> N'Đã hủy';
go
