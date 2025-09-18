const express = require('express');
const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  assignFacultiesToCourse,
  getCoursesForFaculty,
  getCourseByIdForAdmin,
  getCourseWithFaculties
} = require('../controllers/courseController');
const { authMiddleware, roleMiddleware , restrictTo , adminAuth } = require('../Middleware/authmiddleware');

const router = express.Router();

router.post('/create-course', createCourse);
router.get('/get-all-courses', getAllCourses);
router.get('/get-course/:id', getCourseById);
router.put('/update-course/:id', updateCourse);
router.delete('/delete-course/:id', deleteCourse);
router.get('/:id/with-faculties', adminAuth, getCourseWithFaculties);


// Route to assign faculties
router.post('/:courseId/assign-faculties', adminAuth, assignFacultiesToCourse);
router.get('/faculty-courses', authMiddleware, restrictTo('faculty'), getCoursesForFaculty);
router.get('/:id', getCourseByIdForAdmin);

module.exports = router;
