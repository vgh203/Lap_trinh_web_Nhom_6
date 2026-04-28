/**
 * routes/student.routes.js
 * Định nghĩa tất cả các route liên quan đến Student.
 * Áp dụng middleware validateObjectId cho các route có :id.
 *
 * ⚠️  LƯU Ý THỨ TỰ ROUTE QUAN TRỌNG:
 *    Route tĩnh (/top, /search, /stats/avg) phải đặt TRƯỚC route động (/:id)
 *    để tránh Express hiểu nhầm "top", "search", "stats" là :id.
 */

const express = require('express');
const router = express.Router();

const studentController = require('../controllers/student.controller');
const validateObjectId = require('../middlewares/validateObjectId');

// ═══════════════════════════════════════════════════════════════
// ROUTES TĨNH - Đặt trước /:id để tránh xung đột
// ═══════════════════════════════════════════════════════════════

// GET /api/students/top?limit=5
router.get('/top', studentController.getTopStudents);

// GET /api/students/stats/avg
router.get('/stats/avg', studentController.getAverageScore);

// GET /api/students/search?q=keyword
router.get('/search', studentController.searchStudents);

// ═══════════════════════════════════════════════════════════════
// CRUD CƠ BẢN
// ═══════════════════════════════════════════════════════════════

// POST   /api/students      - Tạo sinh viên mới
// GET    /api/students      - Danh sách (pagination + filter)
router
  .route('/')
  .post(studentController.createStudent)
  .get(studentController.getAllStudents);

// GET    /api/students/:id  - Chi tiết sinh viên
// PUT    /api/students/:id  - Cập nhật sinh viên
// DELETE /api/students/:id  - Soft delete sinh viên
router
  .route('/:id')
  .get(validateObjectId, studentController.getStudentById)
  .put(validateObjectId, studentController.updateStudent)
  .delete(validateObjectId, studentController.deleteStudent);

// ═══════════════════════════════════════════════════════════════
// CẬP NHẬT ĐIỂM
// ═══════════════════════════════════════════════════════════════

// PATCH /api/students/:id/score - Chỉ cập nhật điểm
router.patch('/:id/score', validateObjectId, studentController.updateScore);

module.exports = router;
