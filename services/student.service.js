/**
 * services/student.service.js
 * Tầng Service: chứa toàn bộ business logic, tương tác trực tiếp với Model.
 * Controller chỉ gọi service, không được gọi Model trực tiếp.
 */

const Student = require('../models/Student');

// ─── Helper: tạo lỗi có statusCode ───────────────────────────
const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// ═══════════════════════════════════════════════════════════════
// CRUD CƠ BẢN
// ═══════════════════════════════════════════════════════════════

/**
 * Tạo sinh viên mới
 * @param {Object} data - Dữ liệu sinh viên từ request body
 */
const createStudent = async (data) => {
  const student = new Student(data);
  await student.save();
  return student;
};

/**
 * Lấy danh sách sinh viên với pagination & filter theo major
 * @param {Object} query - { page, limit, major }
 */
const getAllStudents = async ({ page = 1, limit = 10, major } = {}) => {
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Giới hạn tối đa 100
  const skip = (pageNum - 1) * limitNum;

  // Xây dựng filter: chỉ lấy sinh viên còn active
  const filter = { isActive: true };
  if (major) {
    filter.major = major;
  }

  // Đồng thời đếm tổng và lấy dữ liệu trang hiện tại
  const [total, students] = await Promise.all([
    Student.countDocuments(filter),
    Student.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .select('-__v'),
  ]);

  return {
    students,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      hasNextPage: pageNum < Math.ceil(total / limitNum),
      hasPrevPage: pageNum > 1,
    },
  };
};

/**
 * Lấy chi tiết một sinh viên theo _id
 * @param {string} id - MongoDB ObjectId
 */
const getStudentById = async (id) => {
  const student = await Student.findById(id);

  if (!student || !student.isActive) {
    throw createError('Không tìm thấy sinh viên', 404);
  }

  return student;
};

/**
 * Cập nhật thông tin sinh viên
 * @param {string} id   - MongoDB ObjectId
 * @param {Object} data - Dữ liệu cần cập nhật
 */
const updateStudent = async (id, data) => {
  // Không cho phép cập nhật isActive qua route này (tránh bypass soft delete)
  delete data.isActive;

  const student = await Student.findOneAndUpdate(
    { _id: id, isActive: true },
    data,
    {
      new: true,           // Trả về document SAU khi cập nhật
      runValidators: true, // Chạy validator của schema
    }
  );

  if (!student) {
    throw createError('Không tìm thấy sinh viên', 404);
  }

  return student;
};

/**
 * Soft delete: đặt isActive = false thay vì xóa khỏi DB
 * @param {string} id - MongoDB ObjectId
 */
const deleteStudent = async (id) => {
  const student = await Student.findOneAndUpdate(
    { _id: id, isActive: true },
    { isActive: false },
    { new: true }
  );

  if (!student) {
    throw createError('Không tìm thấy sinh viên', 404);
  }

  return student;
};

// ═══════════════════════════════════════════════════════════════
// CẬP NHẬT ĐIỂM
// ═══════════════════════════════════════════════════════════════

/**
 * Chỉ cập nhật trường score của sinh viên
 * @param {string} id    - MongoDB ObjectId
 * @param {number} score - Điểm số mới (0 - 100)
 */
const updateScore = async (id, score) => {
  // Validate score
  if (score === undefined || score === null) {
    throw createError('Trường score là bắt buộc', 400);
  }

  const scoreNum = Number(score);
  if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
    throw createError('Điểm số phải là số trong khoảng 0 đến 100', 400);
  }

  const student = await Student.findOneAndUpdate(
    { _id: id, isActive: true },
    { score: scoreNum },
    { new: true, runValidators: true }
  );

  if (!student) {
    throw createError('Không tìm thấy sinh viên', 404);
  }

  return student;
};

// ═══════════════════════════════════════════════════════════════
// API NÂNG CAO
// ═══════════════════════════════════════════════════════════════

/**
 * Lấy top sinh viên có điểm cao nhất
 * @param {number} limit - Số lượng sinh viên cần lấy (mặc định 5)
 */
const getTopStudents = async (limit = 5) => {
  const limitNum = Math.max(1, parseInt(limit));

  const students = await Student.find({ isActive: true })
    .sort({ score: -1 })    // Sắp xếp điểm giảm dần
    .limit(limitNum)
    .select('studentId name email score major');

  return students;
};

/**
 * Tính điểm trung bình của tất cả sinh viên đang active
 * Sử dụng MongoDB Aggregation Pipeline
 */
const getAverageScore = async () => {
  const result = await Student.aggregate([
    // Stage 1: Lọc chỉ sinh viên active
    { $match: { isActive: true } },

    // Stage 2: Tính toán thống kê
    {
      $group: {
        _id: null,
        averageScore: { $avg: '$score' },
        maxScore: { $max: '$score' },
        minScore: { $min: '$score' },
        totalStudents: { $sum: 1 },
      },
    },

    // Stage 3: Làm tròn và định dạng output
    {
      $project: {
        _id: 0,
        averageScore: { $round: ['$averageScore', 2] },
        maxScore: 1,
        minScore: 1,
        totalStudents: 1,
      },
    },
  ]);

  // Nếu chưa có sinh viên nào
  if (result.length === 0) {
    return {
      averageScore: 0,
      maxScore: 0,
      minScore: 0,
      totalStudents: 0,
    };
  }

  return result[0];
};

/**
 * Tìm kiếm sinh viên theo tên (regex, không phân biệt hoa thường)
 * @param {string} keyword - Từ khóa tìm kiếm
 */
const searchStudents = async (keyword) => {
  if (!keyword || keyword.trim() === '') {
    throw createError('Vui lòng cung cấp từ khóa tìm kiếm (q)', 400);
  }

  // Sử dụng Regex để tìm kiếm tương đối (partial match)
  const regex = new RegExp(keyword.trim(), 'i'); // 'i' = case-insensitive

  const students = await Student.find({
    isActive: true,
    name: { $regex: regex },
  })
    .select('studentId name email score major')
    .sort({ name: 1 });

  return students;
};

// ─── Export tất cả các service functions ─────────────────────
module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  updateScore,
  getTopStudents,
  getAverageScore,
  searchStudents,
};
