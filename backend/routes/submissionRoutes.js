const express = require('express');
const router = express.Router();
const { submitCode , getCompletedCourses  , getSubmittedQuestionIdsByCourse,getAllSubmissionsByCourse, getCourseSubmissionsForAdmin } = require('../controllers/submissionController');
const { studentAuth, facultyAuth, adminAuth } = require('../Middleware/authmiddleware');
const facultyController = require('../controllers/facultyController');

// Student submits code
// const { verifyToken, restrictTo } = require('../Middleware/authmiddleware');
// router.post('/submit', verifyToken, restrictTo('student'), submitCode);
// Temporarily remove for Postman testing
router.post('/submit', submitCode);
router.get('/completed-courses', studentAuth, getCompletedCourses);
router.get('/course/:courseId', facultyAuth , getAllSubmissionsByCourse);
router.get('/student-questions/:courseId', studentAuth , getSubmittedQuestionIdsByCourse);

router.get('/admin/course/:courseId', adminAuth, getCourseSubmissionsForAdmin);

// router.get('/course/:courseId', facultyAuth, facultyController.getAllSubmissionsByCourse);



module.exports = router;
