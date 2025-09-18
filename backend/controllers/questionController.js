const { Question, Testcase, Course, User } = require('../models');

exports.createQuestion = async (req, res) => {
  try {
    const { title, description, sample_input, sample_output, course_id, testcases } = req.body;

    const faculty_id = req.user.id;

    const question = await Question.create({
      title,
      description,
      sample_input,
      sample_output,
      course_id,
      faculty_id,
    });

    // Add testcases if provided
    if (testcases && Array.isArray(testcases)) {
      for (const tc of testcases) {
        await Testcase.create({
          input: tc.input,
          output: tc.output,
          is_public: tc.is_public || false,
          question_id: question.id
        });
      }
    }

    res.status(201).json({ message: 'Question created successfully', question });
  } catch (error) {
    res.status(500).json({ message: 'Error creating question', error });
  }
};

exports.getQuestionsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const questions = await Question.findAll({
      where: { course_id: courseId },
      include: [{ model: Testcase }],
      order: [['createdAt', 'ASC']], // optional: order questions by creation date
    });

    res.status(200).json(questions);
  } catch (error) {
    console.error('Error fetching questions by course:', error);
    res.status(500).json({ message: 'Error fetching questions', error: error.message });
  }
};


exports.updateQuestion = async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const { title, description, sample_input, sample_output } = req.body;
    question.title = title || question.title;
    question.description = description || question.description;
    question.sample_input = sample_input || question.sample_input;
    question.sample_output = sample_output || question.sample_output;

    await question.save();
    res.status(200).json({ message: 'Question updated', question });
  } catch (error) {
    res.status(500).json({ message: 'Error updating question', error });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    await question.destroy();
    res.status(200).json({ message: 'Question deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting question', error });
  }
};
