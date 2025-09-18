// Middleware/authmiddleware.js
const jwt = require('jsonwebtoken');
const { User, Student } = require('../models');
const ApiError = require('../utils/ApiError');

// Use a single, consistent secret everywhere
const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

/* --------------------------------- Helpers -------------------------------- */

const getTokenFromRequest = (req) => {
  const header = req.headers['authorization'] || req.header('Authorization');
  if (header && header.startsWith('Bearer ')) return header.slice(7);

  // Optional cookie support (only works if you enabled cookie-parser in server.js)
  if (req.cookies && req.cookies.token) return req.cookies.token;

  return null;
};

const verifyJwtOrThrow = () => (req) => {
  const token = getTokenFromRequest(req);
  if (!token) throw new ApiError(401, 'Authentication required');
  try {
    return jwt.verify(token, JWT_SECRET); // { id, role, iat, exp }
  } catch {
    throw new ApiError(401, 'Unauthorized: Invalid token');
  }
};

/* ------------------------ Generic User (Users table) ----------------------- */

// For logged-in users from the Users table (admin/faculty/candidate)
const authMiddleware = async (req, res, next) => {
  try {
    const decoded = verifyJwtOrThrow()(req);
    const user = await User.findByPk(decoded.id);
    if (!user || user.is_active === false) {
      throw new ApiError(401, 'User not found or inactive');
    }
    // Keep a lean, consistent shape on req.user
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

// Role gate for Users table roles
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Access denied'));
    }
    next();
  };
};

/* ---------------------- Simple JWT check (no DB fetch) --------------------- */

// Lightweight verifier (kept for compatibility with existing usage)
const verifyToken = (req, res, next) => {
  const token = getTokenFromRequest(req);
  if (!token) return res.status(403).json({ message: 'No token provided' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    // Keep consistent shape
    req.user = { id: decoded.id, role: decoded.role };
    next();
  });
};

// Restrict to a single role (Users table roles)
const restrictTo = (role) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: `Access denied: ${role} only` });
    }
    next();
  };
};

/* ----------------------------- Student (JWT) ------------------------------- */

// For students using Student table + student JWT from studentController
const studentAuth = async (req, res, next) => {
  try {
    const decoded = verifyJwtOrThrow()(req);
    // Optional: ensure token role is 'student' (your student login sets it)
    if (decoded.role && decoded.role !== 'student') {
      throw new ApiError(403, 'Forbidden: Student access only');
    }
    const student = await Student.findByPk(decoded.id);
    if (!student) throw new ApiError(401, 'Student not found');
    req.user = { id: student.id, role: 'student' };
    next();
  } catch (err) {
    next(err);
  }
};

/* -------------------------- Faculty / Admin (JWT) -------------------------- */

// Faculty-only (Users table)
const facultyAuth = async (req, res, next) => {
  try {
    const decoded = verifyJwtOrThrow()(req);
    const user = await User.findByPk(decoded.id);
    if (!user) throw new ApiError(401, 'Unauthorized: User not found');
    if (user.role !== 'faculty') throw new ApiError(403, 'Forbidden: Faculty access only');
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

// NOTE: Keeping your existing "adminAuth" behavior (admin OR faculty) to avoid breaking anything.
// If you ever want true admin-only, duplicate this and check user.role === 'admin'.
const adminAuth = async (req, res, next) => {
  try {
    const decoded = verifyJwtOrThrow()(req);
    const user = await User.findByPk(decoded.id);
    if (!user) throw new ApiError(401, 'Unauthorized: User not found');
    if (!['admin', 'faculty'].includes(user.role)) {
      throw new ApiError(403, 'Forbidden: Admin or Faculty only');
    }
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  // Generic Users-table auth + role guards
  authMiddleware,
  roleMiddleware,
  verifyToken,
  restrictTo,

  // Specific role auths
  studentAuth,
  facultyAuth,
  adminAuth,
};
