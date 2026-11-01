use QuanLyPhongGym;
go

/*==============================================================
  TRUY VẤN BÁO CÁO VÀ NGHIỆP VỤ (16 truy vấn tổng hợp đầy đủ)
  Chạy từng truy vấn hoặc chạy toàn bộ để xem kết quả.
==============================================================*/

-- TRUY VẤN 1: SELECT * - xem toàn bộ hội viên
SELECT * FROM HoiVien;
GO

-- TRUY VẤN 2: INNER JOIN - hội viên và gói tập đã đăng ký
SELECT hv.MaHV, hv.HoTen, gt.TenGoi, gt.Gia,
       dk.NgayBatDau, dk.NgayKetThuc, dk.TrangThai
FROM HoiVien AS hv
INNER JOIN DangKy AS dk ON dk.MaHV = hv.MaHV
INNER JOIN GoiTap AS gt ON gt.MaGoi = dk.MaGoi
ORDER BY hv.MaHV;
GO

-- TRUY VẤN 3: LEFT JOIN - tất cả hội viên, kể cả chưa đăng ký gói tập
SELECT hv.MaHV, hv.HoTen, dk.MaDK, gt.TenGoi, dk.NgayBatDau, dk.NgayKetThuc, dk.TrangThai
FROM HoiVien AS hv
LEFT JOIN DangKy AS dk ON dk.MaHV = hv.MaHV
LEFT JOIN GoiTap AS gt ON dk.MaGoi = gt.MaGoi
ORDER BY hv.MaHV;
GO

-- TRUY VẤN 4: RIGHT JOIN - tất cả gói tập, kể cả gói chưa có đăng ký
SELECT gt.MaGoi, gt.TenGoi, gt.Gia, dk.MaDK, dk.MaHV, hv.HoTen, dk.NgayDangKy
FROM DangKy AS dk
RIGHT JOIN GoiTap AS gt ON gt.MaGoi = dk.MaGoi
LEFT JOIN HoiVien AS hv ON dk.MaHV = hv.MaHV
ORDER BY gt.MaGoi;
GO

-- TRUY VẤN 5: FULL OUTER JOIN - ghép PT với lịch tập, giữ cả hai phía
SELECT pt.MaPT, pt.HoTen AS TenPT, l.MaLich, l.NgayTap,
       l.GioBatDau, l.GioKetThuc, l.TrangThai
FROM PT AS pt
FULL OUTER JOIN LichPT AS l ON l.MaPT = pt.MaPT;
GO

-- TRUY VẤN 6: GROUP BY + HAVING - gói tập có từ 2 lượt đăng ký trở lên
SELECT gt.MaGoi, gt.TenGoi, COUNT(dk.MaDK) AS SoLuotDangKy
FROM GoiTap AS gt
INNER JOIN DangKy AS dk ON dk.MaGoi = gt.MaGoi
GROUP BY gt.MaGoi, gt.TenGoi
HAVING COUNT(dk.MaDK) >= 2
ORDER BY SoLuotDangKy DESC;
GO

-- TRUY VẤN 7: Scalar Subquery - gói có giá cao hơn giá trung bình
SELECT MaGoi, TenGoi, ThoiHanThang, Gia
FROM GoiTap
WHERE Gia > (SELECT AVG(Gia) FROM GoiTap)
ORDER BY Gia DESC;
GO

-- TRUY VẤN 8: Table Subquery (Derived Table) - số lần đăng ký theo hội viên
SELECT hv.MaHV, hv.HoTen, ISNULL(ds.SoLanDangKy, 0) AS SoLanDangKy
FROM HoiVien AS hv
LEFT JOIN (
    SELECT MaHV, COUNT(*) AS SoLanDangKy
    FROM DangKy
    GROUP BY MaHV
) AS ds ON ds.MaHV = hv.MaHV;
GO

-- TRUY VẤN 9: UNION - hội viên từng check-in hoặc có lịch PT
SELECT MaHV FROM CheckIn
UNION
SELECT MaHV FROM LichPT;
GO

-- TRUY VẤN 10: INTERSECT - hội viên vừa check-in vừa có lịch PT
SELECT MaHV FROM CheckIn
INTERSECT
SELECT MaHV FROM LichPT;
GO

-- TRUY VẤN 11: EXCEPT - hội viên đã đăng ký nhưng chưa từng check-in
SELECT MaHV FROM DangKy
EXCEPT
SELECT MaHV FROM CheckIn;
GO

-- TRUY VẤN 12: LIKE - tìm hội viên có họ tên chứa 'Nguyễn'
SELECT * FROM HoiVien WHERE HoTen LIKE N'%Nguyễn%';
GO

-- TRUY VẤN 13: BETWEEN - các đăng ký trong năm 2026
SELECT MaDK, MaHV, MaGoi, NgayDangKy, TrangThai
FROM DangKy
WHERE NgayDangKy BETWEEN '2026-01-01' AND '2026-12-31';
GO

-- TRUY VẤN 14: TOP - 5 giao dịch có số tiền cao nhất
SELECT TOP (5) MaTT, MaDK, SoTien, NgayThanhToan
FROM ThanhToan
ORDER BY SoTien DESC;
GO

-- TRUY VẤN 15: TOP PERCENT - 50% gói tập có giá cao nhất
SELECT TOP (50) PERCENT MaGoi, TenGoi, Gia
FROM GoiTap
ORDER BY Gia DESC;
GO

-- TRUY VẤN 16: GROUP BY + SUM - thống kê doanh thu theo tháng
SELECT
    YEAR(NgayThanhToan) AS Nam,
    MONTH(NgayThanhToan) AS Thang,
    COUNT(*) AS SoGiaoDich,
    SUM(SoTien) AS TongDoanhThu
FROM ThanhToan
WHERE TrangThai = N'Đã thanh toán'
GROUP BY YEAR(NgayThanhToan), MONTH(NgayThanhToan)
ORDER BY Nam, Thang;
GO
