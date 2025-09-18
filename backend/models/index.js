const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize('codingdb', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  timezone: '+05:30',
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// ✅ Import models
db.User = require('./users')(sequelize, DataTypes);
db.Course = require('./courses')(sequelize, DataTypes);
db.Student = require('./student')(sequelize, DataTypes);
db.Question = require('./questions')(sequelize, DataTypes);
db.Testcase = require('./testcases')(sequelize, DataTypes);
db.Submission = require('./submissions')(sequelize, DataTypes);
db.Result = require('./results')(sequelize, DataTypes);

// ✅ Associations

// Faculty ↔ Courses (Many-to-Many)
db.Course.belongsToMany(db.User, {
  through: 'coursefaculty',
  as: 'Faculties',
  foreignKey: 'course_id',
  otherKey: 'user_id'
});
db.User.belongsToMany(db.Course, {
  through: 'coursefaculty',
  as: 'Courses',
  foreignKey: 'user_id',
  otherKey: 'course_id'
});

// Student ↔ Courses (Many-to-Many)
db.Student.belongsToMany(db.Course, {
  through: {
    model: 'studentcourse'
  },
  as: 'Courses',
  foreignKey: 'student_id',
  otherKey: 'course_id',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

db.Course.belongsToMany(db.Student, {
  through: {
    model: 'studentcourse'
  },
  as: 'Students',
  foreignKey: 'course_id',
  otherKey: 'student_id',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// ✅ Question ↔ Course + Faculty
db.Question.belongsTo(db.Course, { foreignKey: 'course_id' });
db.Question.belongsTo(db.User, { foreignKey: 'faculty_id' });

// ✅ Testcase ↔ Question
db.Testcase.belongsTo(db.Question, { foreignKey: 'question_id' });
db.Question.hasMany(db.Testcase, { foreignKey: 'question_id' });

// ✅ Submission ↔ Student + Question
db.Submission.belongsTo(db.Student, { foreignKey: 'student_id' });
db.Submission.belongsTo(db.Question, { foreignKey: 'question_id' });

db.Submission.belongsTo(db.Student, { foreignKey: 'student_id' });
db.Student.hasMany(db.Submission, { foreignKey: 'student_id' });

// ✅ Result ↔ Student
db.Result.belongsTo(db.Student, { foreignKey: 'student_id' });

module.exports = db;
