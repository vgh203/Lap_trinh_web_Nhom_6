/**
 * middlewares/errorHandler.js
 * Global Error Handler - Bắt và xử lý tất cả lỗi tập trung tại một nơi.
 * Phải được đăng ký SAU TẤT CẢ routes trong app.js.
 */

const errorHandler = (err, req, res, next) => {
  // Ghi log lỗi ra console để debug
  console.error(`❌  [ErrorHandler] ${err.name}: ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // ── Lỗi validation của Mongoose (dữ liệu không hợp lệ) ──────
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu không hợp lệ',
      errors: messages,
    });
  }

  // ── Lỗi duplicate key (E11000) - vi phạm unique constraint ───
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return res.status(409).json({
      success: false,
      message: `Giá trị "${value}" của trường "${field}" đã tồn tại. Vui lòng sử dụng giá trị khác.`,
    });
  }

  // ── Lỗi CastError - sai kiểu dữ liệu (thường do ObjectId sai) ─
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Giá trị không hợp lệ cho trường "${err.path}": ${err.value}`,
    });
  }

  // ── Lỗi tùy chỉnh có statusCode ──────────────────────────────
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // ── Lỗi không xác định - Internal Server Error ────────────────
  res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau.',
    ...(process.env.NODE_ENV === 'development' && { error: err.message }),
  });
};

module.exports = errorHandler;
