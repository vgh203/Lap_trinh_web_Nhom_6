/**
 * middlewares/validateObjectId.js
 * Kiểm tra tham số :id trên URL có phải là MongoDB ObjectId hợp lệ không.
 * Trả về 400 Bad Request nếu id không hợp lệ.
 */

const mongoose = require('mongoose');

const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `ID không hợp lệ: "${id}". Vui lòng cung cấp MongoDB ObjectId đúng định dạng.`,
    });
  }

  next();
};

module.exports = validateObjectId;
