const express = require('express');
const { User } = require('../models'); // Sequelize model
const { login } = require('../controllers/userController');
const facultyController = require('../controllers/facultyController');
const { facultyAuth } = require('../Middleware/authmiddleware');


//Faculty functionalities
const { addFaculty } = require('../controllers/facultyController');
const { getAllFaculties } = require('../controllers/facultyController');
const { updateFaculty } = require('../controllers/facultyController');
const { deleteFaculty } = require('../controllers/facultyController');



const { authMiddleware, roleMiddleware , verifyToken, restrictTo } = require('../Middleware/authmiddleware');
const ApiError = require('../utils/ApiError');
const bcrypt = require('bcryptjs');

const router = express.Router();


// ✅ Public route to fetch all users (No auth, for testing/demo)
router.get('/all-users', async (req, res, next) => {
  try {
    const users = await User.findAll();
    res.status(200).json({ status: 'success', data: users });
  } catch (err) {
    next(err);
  }
});


// ✅ Create admin route - using Sequelize + MySQL
router.post('/create-admin', async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email ||!phone|| !password) {
      throw new ApiError(400, 'Name, email and password are required');
    }

    // ✅ Check if user already exists (Sequelize + MySQL)
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ApiError(400, 'User already exists with this email');
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Create admin user
    const newAdmin = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'admin'
    });

    res.status(201).json({
      status: 'success',
      message: 'Admin user created',
      data: {
        id: newAdmin.id,
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        role: newAdmin.role
      }
    });
  } catch (err) {
    next(err);
  }
});

// ✅ Other routes (no change needed)
router.get('/', authMiddleware, roleMiddleware('admin'), async (req, res, next) => {
  try {
    const users = await User.findAll();
    res.status(200).json({ status: 'success', data: users });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    res.status(200).json({ status: 'success', data: user });
  } catch (err) {
    next(err);
  }
});


//update user profile
router.put('/me', authMiddleware, async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) throw new ApiError(404, 'User not found');

    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    await user.save();

    res.status(200).json({ status: 'success', data: user });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authMiddleware, roleMiddleware('admin'), async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) throw new ApiError(404, 'User not found');

    await user.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post('/login', login);


router.post('/add-faculty', addFaculty);
router.get('/faculties', getAllFaculties);
router.put('/faculties/update/:id',updateFaculty);
router.delete('/faculties/delete/:id', deleteFaculty);
router.get('/course/:courseId', facultyAuth, facultyController.getSubmissionsByCourse);


module.exports = router;
