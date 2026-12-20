const { getPool, sql } = require('../config/database');

// Chuẩn hóa ngày về dạng YYYY-MM-DD
const normalizeDateString = (value) => {
  if (!value) return null;
  if (typeof value === 'string') {
    const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Kiểm tra ngày giờ tập hợp lệ và không nằm trong quá khứ
const validateScheduleTime = (ngayTap, gioBatDau, gioKetThuc, { checkNotInPast = true } = {}) => {
  const dateStr = normalizeDateString(ngayTap);
  if (!dateStr) {
    return 'Ngày tập không hợp lệ (định dạng YYYY-MM-DD)';
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsedDate = new Date(year, month - 1, day);
  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return 'Ngày tập không tồn tại';
  }

  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
  const startMatch = String(gioBatDau || '').trim().match(timeRegex);
  const endMatch = String(gioKetThuc || '').trim().match(timeRegex);
  if (!startMatch || !endMatch) {
    return 'Giờ tập không hợp lệ (định dạng HH:mm)';
  }

  const startTotalSec = Number(startMatch[1]) * 3600 + Number(startMatch[2]) * 60 + Number(startMatch[3] || 0);
  const endTotalSec = Number(endMatch[1]) * 3600 + Number(endMatch[2]) * 60 + Number(endMatch[3] || 0);

  if (endTotalSec <= startTotalSec) {
    return 'Giờ kết thúc phải lớn hơn giờ bắt đầu';
  }

  if (checkNotInPast) {
    const startDateTime = new Date(
      year,
      month - 1,
      day,
      Number(startMatch[1]),
      Number(startMatch[2]),
      Number(startMatch[3] || 0),
      0
    );
    if (startDateTime < new Date()) {
      return 'Không thể đặt lịch tập trong quá khứ. Vui lòng chọn ngày giờ từ hiện tại trở đi.';
    }
  }

  return null;
};

// Lấy danh sách lịch tập PT
const getAllLichPT = async (req, res, next) => {
  try {
    const { maPT, maHV, ngayTap, trangThai, search } = req.query;
    const pool = await getPool();

    let query = `
      SELECT 
        l.MaLich,
        l.MaHV,
        hv.HoTen as TenHoiVien,
        hv.SoDienThoai as SdtHoiVien,
        l.MaPT,
        pt.HoTen as TenPT,
        pt.ChuyenMon,
        pt.SoDienThoai as SdtPT,
        l.NgayTap,
        CONVERT(varchar(5), l.GioBatDau, 108) as GioBatDau,
        CONVERT(varchar(5), l.GioKetThuc, 108) as GioKetThuc,
        l.TrangThai
      FROM LichPT l
      JOIN HoiVien hv ON l.MaHV = hv.MaHV
      JOIN PT pt ON l.MaPT = pt.MaPT
      WHERE 1=1
    `;

    const request = pool.request();

    if (maPT) {
      query += ` AND l.MaPT = @MaPT`;
      request.input('MaPT', sql.Int, maPT);
    }

    if (maHV) {
      query += ` AND l.MaHV = @MaHV`;
      request.input('MaHV', sql.Int, maHV);
    }

    if (ngayTap) {
      query += ` AND l.NgayTap = @NgayTap`;
      request.input('NgayTap', sql.Date, ngayTap);
    }

    if (trangThai) {
      query += ` AND l.TrangThai = @TrangThai`;
      request.input('TrangThai', sql.NVarChar(30), trangThai);
    }

    if (search) {
      query += ` AND (hv.HoTen LIKE @Search OR pt.HoTen LIKE @Search OR pt.ChuyenMon LIKE @Search)`;
      request.input('Search', sql.NVarChar(100), `%${search}%`);
    }

    query += ` ORDER BY l.NgayTap DESC, l.GioBatDau DESC`;

    const result = await request.query(query);
    res.json({ success: true, data: result.recordset });
  } catch (error) {
    next(error);
  }
};

// Chi tiết lịch PT
const getLichPTById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('MaLich', sql.Int, id)
      .query(`
        SELECT 
          l.MaLich,
          l.MaHV,
          hv.HoTen as TenHoiVien,
          hv.SoDienThoai as SdtHoiVien,
          l.MaPT,
          pt.HoTen as TenPT,
          pt.ChuyenMon,
          l.NgayTap,
          CONVERT(varchar(5), l.GioBatDau, 108) as GioBatDau,
          CONVERT(varchar(5), l.GioKetThuc, 108) as GioKetThuc,
          l.TrangThai
        FROM LichPT l
        JOIN HoiVien hv ON l.MaHV = hv.MaHV
        JOIN PT pt ON l.MaPT = pt.MaPT
        WHERE l.MaLich = @MaLich
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch tập PT' });
    }

    res.json({ success: true, data: result.recordset[0] });
  } catch (error) {
    next(error);
  }
};

// Đặt lịch PT (gọi stored procedure sp_DatLichPT)
const createLichPT = async (req, res, next) => {
  try {
    const { maHV, maPT, ngayTap, gioBatDau, gioKetThuc } = req.body;

    if (!maHV || !maPT || !ngayTap || !gioBatDau || !gioKetThuc) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin đặt lịch' });
    }

    const timeError = validateScheduleTime(ngayTap, gioBatDau, gioKetThuc);
    if (timeError) {
      return res.status(400).json({ success: false, message: timeError });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('MaHV', sql.Int, maHV)
      .input('MaPT', sql.Int, maPT)
      .input('NgayTap', sql.Date, ngayTap)
      .input('GioBatDau', sql.VarChar(10), gioBatDau)
      .input('GioKetThuc', sql.VarChar(10), gioKetThuc)
      .execute('sp_DatLichPT');

    res.status(201).json({
      success: true,
      message: result.recordset[0]?.ThongBao || 'Đặt lịch PT thành công',
      data: { maLich: result.recordset[0]?.MaLichMoi }
    });
  } catch (error) {
    next(error);
  }
};

// Cập nhật trạng thái hoặc thời gian lịch PT
const updateLichPT = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ngayTap, gioBatDau, gioKetThuc, trangThai, maPT } = req.body;

    const pool = await getPool();

    // Lấy thông tin lịch hiện tại
    const existingRes = await pool.request()
      .input('MaLich', sql.Int, id)
      .query(`
        SELECT MaLich, MaHV, MaPT, NgayTap,
               CONVERT(varchar(5), GioBatDau, 108) as GioBatDau,
               CONVERT(varchar(5), GioKetThuc, 108) as GioKetThuc,
               TrangThai
        FROM LichPT
        WHERE MaLich = @MaLich
      `);

    if (existingRes.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch tập PT' });
    }

    const current = existingRes.recordset[0];
    const nextMaPT = maPT ? Number(maPT) : current.MaPT;
    const nextNgayTap = ngayTap || current.NgayTap;
    const nextGioBatDau = gioBatDau || current.GioBatDau;
    const nextGioKetThuc = gioKetThuc || current.GioKetThuc;
    const nextTrangThai = trangThai || current.TrangThai;

    const currentDateStr = normalizeDateString(current.NgayTap);
    const nextDateStr = normalizeDateString(nextNgayTap);
    const isTimeChanged =
      nextDateStr !== currentDateStr ||
      String(nextGioBatDau).slice(0, 5) !== String(current.GioBatDau).slice(0, 5);

    const timeError = validateScheduleTime(nextNgayTap, nextGioBatDau, nextGioKetThuc, {
      checkNotInPast: isTimeChanged && nextTrangThai === 'Đã đặt'
    });
    if (timeError) {
      return res.status(400).json({ success: false, message: timeError });
    }

    // Nếu buổi tập không phải Đã hủy thì kiểm tra chống trùng lịch cho cả PT và Hội viên
    if (nextTrangThai !== 'Đã hủy') {
      const conflictPT = await pool.request()
        .input('MaLich', sql.Int, id)
        .input('MaPT', sql.Int, nextMaPT)
        .input('NgayTap', sql.Date, nextNgayTap)
        .input('GioBatDau', sql.VarChar(10), nextGioBatDau)
        .input('GioKetThuc', sql.VarChar(10), nextGioKetThuc)
        .query(`
          SELECT 1
          FROM LichPT
          WHERE MaLich <> @MaLich
            AND MaPT = @MaPT
            AND NgayTap = @NgayTap
            AND TrangThai <> N'Đã hủy'
            AND CAST(@GioBatDau AS TIME) < GioKetThuc
            AND CAST(@GioKetThuc AS TIME) > GioBatDau
        `);

      if (conflictPT.recordset.length > 0) {
        return res.status(400).json({ success: false, message: 'Huấn luyện viên (PT) đã có lịch tập khác trong khung giờ này' });
      }

      const conflictHV = await pool.request()
        .input('MaLich', sql.Int, id)
        .input('MaHV', sql.Int, current.MaHV)
        .input('NgayTap', sql.Date, nextNgayTap)
        .input('GioBatDau', sql.VarChar(10), nextGioBatDau)
        .input('GioKetThuc', sql.VarChar(10), nextGioKetThuc)
        .query(`
          SELECT 1
          FROM LichPT
          WHERE MaLich <> @MaLich
            AND MaHV = @MaHV
            AND NgayTap = @NgayTap
            AND TrangThai <> N'Đã hủy'
            AND CAST(@GioBatDau AS TIME) < GioKetThuc
            AND CAST(@GioKetThuc AS TIME) > GioBatDau
        `);

      if (conflictHV.recordset.length > 0) {
        return res.status(400).json({ success: false, message: 'Hội viên đã có lịch tập khác trong khung giờ này' });
      }
    }

    await pool.request()
      .input('MaLich', sql.Int, id)
      .input('NgayTap', sql.Date, nextNgayTap)
      .input('GioBatDau', sql.VarChar(10), nextGioBatDau)
      .input('GioKetThuc', sql.VarChar(10), nextGioKetThuc)
      .input('TrangThai', sql.NVarChar(30), nextTrangThai)
      .input('MaPT', sql.Int, nextMaPT)
      .query(`
        UPDATE LichPT
        SET NgayTap = @NgayTap,
            GioBatDau = CAST(@GioBatDau AS TIME),
            GioKetThuc = CAST(@GioKetThuc AS TIME),
            TrangThai = @TrangThai,
            MaPT = @MaPT
        WHERE MaLich = @MaLich
      `);

    res.json({ success: true, message: 'Cập nhật lịch tập PT thành công' });
  } catch (error) {
    next(error);
  }
};

// Xóa lịch PT
const deleteLichPT = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pool = await getPool();

    await pool.request()
      .input('MaLich', sql.Int, id)
      .query(`DELETE FROM LichPT WHERE MaLich = @MaLich`);

    res.json({ success: true, message: 'Xóa lịch tập PT thành công' });
  } catch (error) {
    next(error);
  }
};

// Dành cho Hội viên: Xem lịch PT của mình
const getMyLichPT = async (req, res, next) => {
  try {
    const maHV = req.user.maHV;
    if (!maHV) {
      return res.status(404).json({ success: false, message: 'Tài khoản chưa được liên kết với hội viên' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('MaHV', sql.Int, maHV)
      .query(`
        SELECT 
          l.MaLich,
          l.MaHV,
          l.MaPT,
          pt.HoTen as TenPT,
          pt.ChuyenMon,
          pt.SoDienThoai as SdtPT,
          pt.Email as EmailPT,
          l.NgayTap,
          CONVERT(varchar(5), l.GioBatDau, 108) as GioBatDau,
          CONVERT(varchar(5), l.GioKetThuc, 108) as GioKetThuc,
          l.TrangThai
        FROM LichPT l
        JOIN PT pt ON l.MaPT = pt.MaPT
        WHERE l.MaHV = @MaHV
        ORDER BY l.NgayTap DESC, l.GioBatDau DESC
      `);

    res.json({ success: true, data: result.recordset });
  } catch (error) {
    next(error);
  }
};

// Dành cho Hội viên: Tự đặt lịch PT
const memberBookLichPT = async (req, res, next) => {
  try {
    const maHV = req.user.maHV;
    if (!maHV) {
      return res.status(404).json({ success: false, message: 'Tài khoản chưa được liên kết với hội viên' });
    }

    const { maPT, ngayTap, gioBatDau, gioKetThuc } = req.body;

    if (!maPT || !ngayTap || !gioBatDau || !gioKetThuc) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ ngày giờ và chọn PT' });
    }

    const timeError = validateScheduleTime(ngayTap, gioBatDau, gioKetThuc);
    if (timeError) {
      return res.status(400).json({ success: false, message: timeError });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('MaHV', sql.Int, maHV)
      .input('MaPT', sql.Int, maPT)
      .input('NgayTap', sql.Date, ngayTap)
      .input('GioBatDau', sql.VarChar(10), gioBatDau)
      .input('GioKetThuc', sql.VarChar(10), gioKetThuc)
      .execute('sp_DatLichPT');

    res.status(201).json({
      success: true,
      message: result.recordset[0]?.ThongBao || 'Đặt lịch PT thành công',
      data: { maLich: result.recordset[0]?.MaLichMoi }
    });
  } catch (error) {
    next(error);
  }
};

// Hội viên tự hủy lịch hẹn
const memberCancelLichPT = async (req, res, next) => {
  try {
    const maHV = req.user.maHV;
    const { id } = req.params;

    const pool = await getPool();
    const check = await pool.request()
      .input('MaLich', sql.Int, id)
      .input('MaHV', sql.Int, maHV)
      .query(`SELECT TrangThai FROM LichPT WHERE MaLich = @MaLich AND MaHV = @MaHV`);

    if (check.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch tập của bạn' });
    }

    if (check.recordset[0].TrangThai === 'Hoàn thành') {
      return res.status(400).json({ success: false, message: 'Buổi tập đã hoàn thành, không thể hủy' });
    }

    await pool.request()
      .input('MaLich', sql.Int, id)
      .query(`UPDATE LichPT SET TrangThai = N'Đã hủy' WHERE MaLich = @MaLich`);

    res.json({ success: true, message: 'Đã hủy lịch tập thành công' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllLichPT,
  getLichPTById,
  createLichPT,
  updateLichPT,
  deleteLichPT,
  getMyLichPT,
  memberBookLichPT,
  memberCancelLichPT
};
