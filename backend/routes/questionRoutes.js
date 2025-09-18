const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const { authMiddleware, roleMiddleware } = require('../Middleware/authmiddleware');
const { studentAuth } = require('../Middleware/authmiddleware');

// Add question (faculty only)
router.post('/add', authMiddleware, roleMiddleware('faculty'), questionController.createQuestion);

// Get all questions for a course
router.get('/course/:courseId', studentAuth, questionController.getQuestionsByCourse);
// Get a specific question by ID (faculty only)
router.get('/course1/:courseId', authMiddleware, roleMiddleware('faculty'), questionController.getQuestionsByCourse);

// Update a question (faculty only)
router.put('/update/:id', authMiddleware, roleMiddleware('faculty'), questionController.updateQuestion);

// Delete a question (faculty only)
router.delete('/delete/:id', authMiddleware, roleMiddleware('faculty'), questionController.deleteQuestion);

module.exports = router;
