const xlsx = require('xlsx');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Student, Course , Question } = require('../models');
const ApiError = require('../utils/ApiError');

// Helper: Generate password
function generatePassword(email, phone) {
  return email.split('@')[0] + phone.slice(-4);
}

// Upload students from Excel
exports.uploadStudents = async (req, res) => {
  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(sheet);

    for (let student of data) {
      const { Name, Email, Phone, CourseCode } = student;

      const course = await Course.findOne({ where: { course_code: CourseCode } });
      if (!course) continue;

      const password = await bcrypt.hash(generatePassword(Email, Phone), 10);
      const created = await Student.create({ name: Name, email: Email, phone: Phone, password });
      await created.addCourse(course);
    }

    res.status(200).json({ message: 'Students uploaded and assigned to courses.' });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};

// Add single student manually
exports.addStudent = async (req, res, next) => {
  try {
    const { name, email, phone, course_code } = req.body;

    if (!name || !email || !phone || !course_code) {
      throw new ApiError(400, 'All fields are required');
    }

    const rawPassword = 'Sebin1234!';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const course = await Course.findOne({ where: { course_code } });
    if (!course) {
      throw new ApiError(404, 'Course not found');
    }

    const student = await Student.create({
      name,
      email,
      phone,
      password: hashedPassword
    });

    // ✅ Establish relation
    await student.addCourse(course);

    res.status(201).json({
      message: 'Student added successfully and assigned to course',
      student,
      rawPassword
    });
  } catch (err) {
    next(err);
  }
};



// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [
        {
          model: Course,
          as: 'Courses',
          attributes: ['id', 'course_code', 'name'],
          through: { attributes: [] } // Hide join-tables
        }
      ],
      order: [['name', 'ASC']],
    });

    // If your frontend expects main fields + course_code
    const result = students.map(student => ({
      id: student.id,
      name: student.name,
      email: student.email,
      phone: student.phone,
      // If multiple courses, you can change as needed:
      course_code: (student.Courses && student.Courses[0]?.course_code) || '',
      course_name: (student.Courses && student.Courses[0]?.name) || '',
      // You may include all assigned courses if needed:
      // courses: student.Courses.map(c => ({ course_code: c.course_code, ... }))
    }));

    res.status(200).json({ success: true,
                          count: students.length,
                          students: result });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching students', error: err.message });
  }
};

// Update student details
exports.updateStudent = async (req, res) => {
  const studentId = req.params.id;
  const { name, email, phone } = req.body;

  try {
    const student = await Student.findByPk(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    student.name = name || student.name;
    student.email = email || student.email;
    student.phone = phone || student.phone;

    await student.save();
    res.status(200).json({ message: 'Student updated', student });
  } catch (err) {
    res.status(500).json({ message: 'Update failed', error: err.message });
  }
};

// Remove student from course
exports.removeStudentFromCourse = async (req, res) => {
  const { studentId, courseId } = req.params;

  try {
    const student = await Student.findByPk(studentId);
    const course = await Course.findByPk(courseId);

    if (!student || !course) {
      return res.status(404).json({ message: 'Student or course not found' });
    }

    await student.removeCourse(course);
    res.status(200).json({ message: 'Student removed from course' });
  } catch (err) {
    res.status(500).json({ message: 'Remove failed', error: err.message });
  }
};

// Student login
exports.loginStudent = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) throw new ApiError(400, 'Email and password are required');

    const student = await Student.findOne({ where: { email } });
    if (!student) throw new ApiError(401, 'Student not found');

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) throw new ApiError(401, 'Incorrect password');

    const token = jwt.sign(
      { id: student.id, role: 'student' },
      process.env.JWT_SECRET || 'secretkey',
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Student login successful',
      token,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone
      }
    });
  } catch (err) {
    next(err);
  }
};

// Get student courses
exports.getCoursesWithExamStatus = async (req, res) => {
  try {
    const studentId = req.user.id;
    console.log('Fetching courses for student:', studentId);
    // Fetch student's courses
    const student = await Student.findByPk(studentId, {
      include: {
        model: Course,
        as: 'Courses',
        through: { attributes: [] }
      }
    });
    console.log('Student courses:', student.Courses);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // For each course, check if any Questions exist with that course_id → means "exam exists"
    const result = [];
    for (const course of student.Courses) {
      const questionCount = await Question.count({ where: { course_id: course.id } });
      result.push({
        id: course.id,
        name: course.name,
        description: course.description,
        course_code: course.course_code,
        hasExam: questionCount > 0
      });
    }
    res.status(200).json({ courses: result });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch courses', error: err.message });
  }
};
