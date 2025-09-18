import React, { useState } from 'react';
import AdminLayout from '../pages/AdminLayout'; // ✅ Ensure correct import path

import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

const AddStudent = () => {
  const [student, setStudent] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    courseId: '',
  });

  const [openPopup, setOpenPopup] = useState(false);
  const [excelFile, setExcelFile] = useState(null);

  const courses = [
    { id: 'CSE101', name: 'Computer Science' },
    { id: 'ECE102', name: 'Electronics' },
    { id: 'MECH103', name: 'Mechanical Engineering' },
    { id: 'CIVIL104', name: 'Civil Engineering' },
  ];

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Student submitted:', student);
    // TODO: Add POST request here
  };

  const handleFileChange = (e) => {
    setExcelFile(e.target.files[0]);
  };

  const handlePopupSubmit = () => {
    console.log('Uploaded Excel file:', excelFile);
    console.log('Course ID:', student.courseId);
    setOpenPopup(false); // Close popup after submission
  };

  return (
    <AdminLayout>
      <Box
        sx={{
          width: '100vw',
          height: 'calc(100vh - 64px)',
          backgroundColor: '#f9fafb',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Paper
          elevation={3}
          sx={{ p: 4, borderRadius: 2, width: '100%', maxWidth: 500 }}
        >
          <Typography
            variant="h5"
            gutterBottom
            sx={{ textAlign: 'center', color: '#1d4ed8' }}
          >
            Add Student
          </Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate autoComplete="off">
            <TextField
              fullWidth
              label="Name"
              name="name"
              value={student.name}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              value={student.email}
              onChange={handleChange}
              type="email"
              variant="outlined"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone Number"
              name="phoneNumber"
              value={student.phoneNumber}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              required
            />
            <TextField
              select
              fullWidth
              label="Course ID"
              name="courseId"
              value={student.courseId}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              required
            >
              {courses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.name} ({course.id})
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              type="submit"
              fullWidth
              sx={{ mt: 3, backgroundColor: '#2563eb' }}
            >
              Add Student
            </Button>

            {/* 🔵 Button to open popup */}
            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 2 }}
              onClick={() => setOpenPopup(true)}
            >
              Upload Excel Sheet
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* ✅ Footer */}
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

      {/* 🔵 Popup Modal */}
      <Dialog open={openPopup} onClose={() => setOpenPopup(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#1d4ed8', color: 'white' }}>
          Upload Excel Sheet
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <TextField
            fullWidth
            label="Selected Course ID"
            value={student.courseId}
            InputProps={{
              readOnly: true,
            }}
            margin="normal"
            variant="outlined"
          />
          <Button variant="outlined" component="label" sx={{ mt: 2 }}>
            Upload Excel File
            <input type="file" hidden onChange={handleFileChange} accept=".xlsx, .xls" />
          </Button>
          {excelFile && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Selected File: {excelFile.name}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenPopup(false)}>Cancel</Button>
          <Button variant="contained" onClick={handlePopupSubmit} sx={{ backgroundColor: '#2563eb' }}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </AdminLayout>
  );
};

export default AddStudent;
