/**
 * controllers/student.controller.js
 * Tầng Controller: nhận request, gọi service, trả về response.
 * Không chứa business logic - chỉ điều phối luồng dữ liệu.
 */

const studentService = require('../services/student.service');

// ═══════════════════════════════════════════════════════════════
// CRUD CƠ BẢN
// ═══════════════════════════════════════════════════════════════

/**
 * POST /api/students
 * Tạo sinh viên mới
 */
const createStudent = async (req, res, next) => {
  try {
    const student = await studentService.createStudent(req.body);

    res.status(201).json({
      success: true,
      message: 'Tạo sinh viên thành công',
      data: student,
    });
  } catch (err) {
    next(err); // Chuyển lỗi sang errorHandler middleware
  }
};

/**
 * GET /api/students
 * Lấy danh sách sinh viên (pagination + filter major)
 * Query params: page, limit, major
 */
const getAllStudents = async (req, res, next) => {
  try {
    const { page, limit, major } = req.query;
    const result = await studentService.getAllStudents({ page, limit, major });

    res.status(200).json({
      success: true,
      message: 'Lấy danh sách sinh viên thành công',
      data: result.students,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/students/:id
 * Lấy chi tiết một sinh viên
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Lấy thông tin sinh viên thành công',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/students/:id
 * Cập nhật toàn bộ thông tin sinh viên
 */
const updateStudent = async (req, res, next) => {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Cập nhật sinh viên thành công',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/students/:id
 * Soft delete: đặt isActive = false
 */
const deleteStudent = async (req, res, next) => {
  try {
    await studentService.deleteStudent(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Xóa sinh viên thành công (soft delete)',
    });
  } catch (err) {
    next(err);
  }
};

// ═══════════════════════════════════════════════════════════════
// CẬP NHẬT ĐIỂM
// ═══════════════════════════════════════════════════════════════

/**
 * PATCH /api/students/:id/score
 * Chỉ cập nhật điểm số
 */
const updateScore = async (req, res, next) => {
  try {
    const { score } = req.body;
    const student = await studentService.updateScore(req.params.id, score);

    res.status(200).json({
      success: true,
      message: 'Cập nhật điểm thành công',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

// ═══════════════════════════════════════════════════════════════
// API NÂNG CAO
// ═══════════════════════════════════════════════════════════════

/**
 * GET /api/students/top?limit=5
 * Lấy top sinh viên theo điểm cao nhất
 */
const getTopStudents = async (req, res, next) => {
  try {
    const { limit } = req.query;
    const students = await studentService.getTopStudents(limit);

    res.status(200).json({
      success: true,
      message: `Top ${students.length} sinh viên có điểm cao nhất`,
      data: students,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/students/stats/avg
 * Tính điểm trung bình toàn bộ sinh viên
 */
const getAverageScore = async (req, res, next) => {
  try {
    const stats = await studentService.getAverageScore();

    res.status(200).json({
      success: true,
      message: 'Thống kê điểm số sinh viên',
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/students/search?q=keyword
 * Tìm kiếm sinh viên theo tên
 */
const searchStudents = async (req, res, next) => {
  try {
    const { q } = req.query;
    const students = await studentService.searchStudents(q);

    res.status(200).json({
      success: true,
      message: `Tìm thấy ${students.length} sinh viên`,
      keyword: q,
      data: students,
    });
  } catch (err) {
    next(err);
  }
};

// ─── Export ───────────────────────────────────────────────────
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
