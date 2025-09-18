const express = require('express');
const multer = require('multer');
const {
  loginStudent,
  uploadStudents,
  getAllStudents,
  addStudent,
  updateStudent,
  removeStudentFromCourse,
  getCoursesWithExamStatus,
  //checkExamStatus
} = require('../controllers/studentController');
const { authMiddleware, studentAuth } = require('../Middleware/authmiddleware');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/get-all-students' , getAllStudents);
router.post('/upload', upload.single('file'), uploadStudents);
router.post('/add', addStudent);
router.put('/update/:id', updateStudent);
router.delete('/remove/:studentId/:courseId', removeStudentFromCourse);
router.post('/login', loginStudent);
router.get('/courses-with-exams', studentAuth, getCoursesWithExamStatus);

// ✅ Add exam status check route
//router.get('/exam-status', authMiddleware, checkExamStatus);

module.exports = router;
