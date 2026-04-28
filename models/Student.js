/**
 * models/Student.js
 * Mongoose schema & model cho thực thể Sinh viên
 */

const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    // Mã sinh viên - duy nhất, bắt buộc
    studentId: {
      type: String,
      required: [true, 'Mã sinh viên là bắt buộc'],
      unique: true,
      trim: true,
    },

    // Họ tên sinh viên - bắt buộc
    name: {
      type: String,
      required: [true, 'Họ tên sinh viên là bắt buộc'],
      trim: true,
    },

    // Email sinh viên - bắt buộc, duy nhất
    email: {
      type: String,
      required: [true, 'Email sinh viên là bắt buộc'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
    },

    // Điểm số: 0 - 100, mặc định 0
    score: {
      type: Number,
      min: [0, 'Điểm không được nhỏ hơn 0'],
      max: [100, 'Điểm không được lớn hơn 100'],
      default: 0,
    },

    // Ngành học
    major: {
      type: String,
      enum: {
        values: ['IT', 'Business', 'Design', 'Marketing'],
        message: 'Ngành học phải là một trong: IT, Business, Design, Marketing',
      },
    },

    // Ngày nhập học - mặc định thời điểm tạo
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },

    // Trạng thái hoạt động (dùng cho soft delete)
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    // Tự động thêm createdAt và updatedAt
    timestamps: true,
    // Loại bỏ __v khỏi kết quả trả về
    versionKey: false,
  }
);

// ─── Index để tăng tốc độ tìm kiếm ──────────────────────────
studentSchema.index({ name: 'text' });      // Full-text search theo tên
studentSchema.index({ major: 1 });          // Filter theo ngành
studentSchema.index({ score: -1 });         // Sắp xếp theo điểm giảm dần

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
