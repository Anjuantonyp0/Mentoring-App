import React, { useState } from 'react';
import AdminLayout from '../pages/AdminLayout';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api/courses/create-course';

const AddCourse = () => {
  const [courseData, setCourseData] = useState({
  name: '',
  course_code: '',
  description: '',
  startDate: '',
  endDate: '',
  is_active: true,
});

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCourseData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(API_URL, courseData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('✅ Course added successfully!');
      navigate('/admin/view-courses');
    } catch (error) {
      console.error('Error adding course:', error.response?.data || error.message);
      alert('❌ Failed to add course: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <AdminLayout>
      <Box
        sx={{
          width: '100vw',
          height: 'calc(100vh - 64px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f9fafb',
          px: 2,
        }}
      >
        <Paper elevation={3} sx={{ padding: 3, width: '100%', maxWidth: 400 }}>
          <Typography variant="h6" gutterBottom align="center">
            Add New Course
          </Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              label="Course Name"
              name="name"
              value={courseData.courseName}
              onChange={handleChange}
              variant="outlined"
              margin="dense"
              required
            />
            <TextField
              fullWidth
              label="Course Code"
              name="course_code"
              value={courseData.courseCode}
              onChange={handleChange}
              variant="outlined"
              margin="dense"
              required
            />
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={courseData.description}
              onChange={handleChange}
              variant="outlined"
              margin="dense"
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              label="Start Date"
              name="startDate"
              type="date"
              value={courseData.startDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              margin="dense"
              required
            />
            <TextField
              fullWidth
              label="End Date"
              name="endDate"
              type="date"
              value={courseData.endDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              margin="dense"
              required
            />
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 2 }}
            >
              Submit
            </Button>
          </Box>
        </Paper>
      </Box>

      <Box
        component="footer"
        sx={{
          textAlign: 'center',
          py: 2,
          backgroundColor: 'gray',
          color: 'white',
          fontSize: '14px',
          width: '100%',
        }}
      >
        © {new Date().getFullYear()} ICTAK. All rights reserved.
      </Box>
    </AdminLayout>
  );
};

export default AddCourse;
