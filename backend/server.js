const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { testConnection } = require('./config/connection');
const { sequelize } = require('./config/connection');
const ApiError = require('./utils/ApiError');
const mysql = require('mysql2/promise');
const courseRoutes = require('./routes/courseroutes');
const studentRoutes = require('./routes/studentRoutes');
const questionRoutes = require('./routes/questionRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const resultsRoutes = require('./routes/resultRoutes');

const userRoutes = require('./routes/userroutes');

dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.get('/', (req, res) => {
  res.send('Welcome to the Coding Platform API');
});

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');
  next();
});

app.use(express.json());
app.use(morgan('dev'));


app.use('/api/v1/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes);


app.use('/api/questions', questionRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/results', resultsRoutes);


app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

testConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
  });
});


