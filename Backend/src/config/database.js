const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER || 'gym_app',
  password: process.env.DB_PASSWORD || 'GymAppPassword123!',
  server: process.env.DB_SERVER || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '1433', 10),
  database: process.env.DB_NAME || 'QuanLyPhongGym',
  connectionTimeout: 30000,
  requestTimeout: 30000,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
    useUTC: false
  },
  pool: {
    max: 15,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool = null;
let connectingPromise = null;

const getPool = async () => {
  if (pool && pool.connected) {
    return pool;
  }

  if (!connectingPromise) {
    connectingPromise = new sql.ConnectionPool(config)
      .connect()
      .then((connectedPool) => {
        pool = connectedPool;
        connectingPromise = null;
        connectedPool.on('error', (err) => {
          console.error('⚠️ Lỗi kết nối SQL Pool:', err.message);
          pool = null;
        });
        console.log('✅ Đã kết nối cơ sở dữ liệu QuanLyPhongGym thành công!');
        return pool;
      })
      .catch((err) => {
        pool = null;
        connectingPromise = null;
        console.error('❌ Kết nối database thất bại:', err.message);
        throw err;
      });
  }

  return connectingPromise;
};

module.exports = {
  sql,
  get poolPromise() {
    return getPool();
  },
  getPool
};
