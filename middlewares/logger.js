/**
 * middlewares/logger.js
 * Ghi log thông tin request: method, URL, status code và thời gian xử lý
 */

const logger = (req, res, next) => {
  const start = Date.now(); // Ghi nhận thời điểm bắt đầu

  // Lắng nghe sự kiện 'finish' của response để tính response time
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();

    // Chọn màu log dựa trên status code
    const statusCode = res.statusCode;
    let statusColor = '\x1b[32m'; // Xanh lá - 2xx
    if (statusCode >= 400 && statusCode < 500) statusColor = '\x1b[33m'; // Vàng - 4xx
    if (statusCode >= 500) statusColor = '\x1b[31m';                     // Đỏ   - 5xx
    const reset = '\x1b[0m';

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} - ${statusColor}${statusCode}${reset} | ${duration}ms`
    );
  });

  next();
};

module.exports = logger;
