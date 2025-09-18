// const axios = require('axios');
// const { Submission, Question, Student } = require('../models');

// exports.submitCode = async (req, res) => {
//   try {
//     const { question_id, student_id, code, language_id } = req.body;

//     // Check question and student validity
//     const question = await Question.findByPk(question_id);
//     const student = await Student.findByPk(student_id);

//     if (!question || !student) {
//       return res.status(404).json({ message: 'Invalid question or student' });
//     }

//     // Send submission to Judge0
//     const judge0Response = await axios.post(
//       'http://localhost:2358/submissions?base64_encoded=false&wait=true',
//       {
//         source_code: code,
//         language_id,
//         stdin: '', // You can attach test case input here
//       },
//       {
//         headers: {
//           'Content-Type': 'application/json',
//           'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
//           'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
//         },
//       }
//     );

//     const token = judge0Response.data.token;

//     // Poll for result (wait up to 5 seconds)
//     let resultData = null;
//     for (let i = 0; i < 10; i++) {
//       const result = await axios.get(
//         `http://localhost:2358/submissions/${token}?base64_encoded=false`,
//         {
//           headers: {
//       'Content-Type': 'application/json',
//       'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
//       'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
//         }
// ,
//         }
//       );

//       if (result.data.status.id >= 3) {
//         resultData = result.data;
//         break;
//       }
//       await new Promise((r) => setTimeout(r, 500));
//     }

//     if (!resultData) {
//       return res.status(504).json({ message: 'Judge0 timeout' });
//     }

//     // Save submission
//     const submission = await Submission.create({
//       code,
//       language_id,
//       question_id,
//       student_id,
//       status: resultData.status.description,
//       output: resultData.stdout || resultData.compile_output || resultData.stderr || 'No output',
//       execution_time: resultData.time,
//       score: resultData.status.id === 3 ? 100 : 0, // assuming ID 3 means success
//     });

//     res.status(200).json({
//       message: 'Submission complete',
//       submission,
//     });
//   } catch (error) {
//     console.error('❌ Error submitting code:', error);
//     res.status(500).json({ message: 'Submission failed', error: error.message });
//   }
// };







const axios = require('axios');
const { Submission, Question, Student, Course , User} = require('../models');

exports.submitCode = async (req, res) => {
  try {
    const { question_id, student_id, code, language_id , sample_input , sample_output } = req.body;

    // Validate question and student
    const question = await Question.findByPk(question_id);
    const student = await Student.findByPk(student_id);
    if (!question || !student) {
      return res.status(404).json({ message: 'Invalid question or student' });
    }

    // Submit to local Judge0 (no RapidAPI headers)
    const judge0Response = await axios.post(
      'http://localhost:2358/submissions?base64_encoded=false&wait=true',
      {
        source_code: code,
        language_id,
        stdin : sample_input || '', 
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    const resultData = judge0Response.data;


    const authHeader = req.headers.authorization || '';
    const jwtToken = req.body.jwt_token || (authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '');

    if (!jwtToken) {
      return res.status(401).json({ message: 'Unauthorized: No JWT token provided' });
    }


    console.log(typeof(resultData.stdout) , typeof(sample_output));
    if ((resultData.stdout || '').trim() !== (sample_output || '').trim()) {
      resultData.status = {
        id: 4, // Assuming 4 means wrong answer
        description: 'Wrong Answer',
      };
    }

    console.log('Response:', resultData, resultData.token);


    // Save to DB
    const submission = await Submission.create({
      code,
      language_id,
      question_id,
      student_id,
      status: resultData.status.description,
      output:
        resultData.stdout ||
        resultData.compile_output ||
        resultData.stderr ||
        'No output',
      token:resultData.token || null,
      execution_time: resultData.time || null,
      score: resultData.status.id === 3 ? 100 : 0,
    });

    res.status(200).json({
      message: 'Submission complete',
      submission,
    });
    res.status(200).json({
  message: 'Submission complete',
  result: resultData
});

  } catch (error) {
    console.error('❌ Judge0 Error:', error);
    res.status(500).json({ message: 'Submission failed', error: error.message });
  }
};


exports.getCompletedCourses = async (req, res) => {
  try {
    const studentId = req.user.id;
    // Find all submissions by this student, get unique course_ids
    const submissions = await Submission.findAll({
      where: { student_id: studentId },
      include: [{ model: Question, attributes: ['course_id'] }]
    });
    // Collect unique course_ids
    const courseIds = [...new Set(submissions.map(s => s.Question.course_id))];
    res.status(200).json({ courses: courseIds });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch completed courses", error: err.message });
  }
};


exports.getAllSubmissionsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Find all submissions where submission.question->course_id = courseId
    const submissions = await Submission.findAll({
      include: [
        {
          model: Question,
          where: { course_id: courseId },
          attributes: [], // no extra question data needed here
        },
        {
          model: Student,
          attributes: ['id', 'name', 'email'], // include required student info
        },
      ],
      order: [['createdAt', 'DESC']], // order by latest first
    });

    // Format response (optional)
    const submissionData = submissions.map(sub => ({
      id: sub.id,
      student_id: sub.student_id,
      student_name: sub.Student ? sub.Student.name : 'Unknown',
      student_email: sub.Student ? sub.Student.email : 'Unknown',
      question_id: sub.question_id,
      code: sub.code,
      language_id: sub.language_id,
      status: sub.status,
      output: sub.output,
      execution_time: sub.execution_time,
      score: sub.score,
      createdAt: sub.createdAt,
    }));

    res.status(200).json({ submissions: submissionData });
  } catch (error) {
    console.error('Error fetching all submissions by course:', error);
    res.status(500).json({ message: 'Failed to fetch submissions', error: error.message });
  }
};

exports.getSubmittedQuestionIdsByCourse = async (req, res) => {
  try {
    const studentId = req.user.id;
    const courseId = req.params.courseId;

    // Find all submissions for this student filtered by questions in this course
    const submissions = await Submission.findAll({
      where: { student_id: studentId },
      include: [{
        model: Question,
        where: { course_id: courseId },
        attributes: []  // no extra question data needed here
      }],
      attributes: ['question_id'], // only need question IDs
      group: ['question_id']
    });

    const submittedQuestionIds = submissions.map(sub => sub.question_id);

    res.status(200).json(submittedQuestionIds);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submitted questions', error: error.message });
  }
};




// Admin: get all submissions for a specific course with details
exports.getCourseSubmissionsForAdmin = async (req, res) => {
  try {
    const { courseId } = req.params;

    const submissions = await Submission.findAll({
      include: [
        {
          model: Question,
          attributes: ['id', 'title', 'course_id'],
          where: { course_id: courseId },               // ✅ filter by course
          include: [
            { model: Course, attributes: ['id', 'name', 'course_code'] }, // course info
            { model: User, attributes: ['id', 'name', 'email'] }          // faculty (author of question)
          ]
        },
        {
          model: Student,
          attributes: ['id', 'name', 'email'] // student info
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      submissions
    });
  } catch (error) {
    console.error('Error fetching submissions (admin by course):', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submissions',
      error: error.message
    });
  }
};
