require('dotenv').config();
const app = require('./app');
const { getPool } = require('./config/database');

const PORT = process.env.PORT || 5000;

// Khởi động server với cơ chế tự động thử lại khi SQL Server đang khởi động (Auto-Close / Cold Boot)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const startServer = async () => {
  const MAX_RETRIES = 5;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await getPool();
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server Quản Lý Phòng Gym đang chạy tại: http://localhost:${PORT} (hỗ trợ kết nối LAN cho Mobile iOS/Android)`);
      });
      return;
    } catch (error) {
      if (attempt < MAX_RETRIES) {
        console.warn(`⏳ Lần thử kết nối Database ${attempt}/${MAX_RETRIES} chưa sẵn sàng (${error.message}). Thử lại sau 3 giây...`);
        await wait(3000);
      } else {
        console.error('Không thể khởi động server do lỗi kết nối Database:', error.message);
        process.exit(1);
      }
    }
  }
};

startServer();
