// Xử lý lỗi toàn cục
const errorHandler = (err, req, res, next) => {
  console.error('⚠️ Lỗi hệ thống:', err.message || err);

  // Lỗi nghiệp vụ từ RAISERROR / THROW hoặc vi phạm ràng buộc dữ liệu trong SQL Server -> HTTP 400
  const isSqlBusinessOrConstraintError =
    (typeof err.number === 'number' && err.number >= 50000) ||
    [2627, 2601, 547].includes(err.number);

  const statusCode =
    res.statusCode !== 200
      ? res.statusCode
      : isSqlBusinessOrConstraintError
        ? 400
        : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Đã xảy ra lỗi trên hệ thống máy chủ',
    error: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
};

module.exports = {
  errorHandler
};
