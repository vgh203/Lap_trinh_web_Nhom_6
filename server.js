/**
 * ============================================================
 * Student Management API - Entry Point
 * Người thực hiện: N23DCCN163
 * Mô tả: Khởi động server Express và kết nối MongoDB
 * ============================================================
 */

require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_management';

// ─── Kết nối MongoDB ──────────────────────────────────────────
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅  Kết nối MongoDB thành công:', MONGODB_URI);

    // Chỉ khởi động server sau khi DB kết nối thành công
    app.listen(PORT, () => {
      console.log(`🚀  Server đang chạy tại http://localhost:${PORT}`);
      console.log(`📚  Môi trường: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('❌  Kết nối MongoDB thất bại:', err.message);
    process.exit(1);
  });

// ─── Xử lý lỗi không bắt được (unhandled) ─────────────────────
process.on('unhandledRejection', (reason) => {
  console.error('⚠️  Unhandled Rejection:', reason);
  process.exit(1);
});
