import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AdminLyout from './AdminLayout';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1/users';

const AddFaculty = () => {
  const [faculty, setFaculty] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFaculty({ ...faculty, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/add-faculty`, faculty, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('✅ Faculty added successfully!');
      setFaculty({ name: '', email: '', phone: '', password: '' });
      navigate('/admin/viewfaculty'); // 👈 Redirect to ViewFaculty page
    } catch (err) {
      console.error('Error adding faculty:', err.response?.data || err.message);
      alert('❌ Failed to add faculty: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <AdminLyout>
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
        <Paper elevation={3} sx={{ p: 4, borderRadius: 2, width: '100%', maxWidth: 500 }}>
          <Typography variant="h5" gutterBottom sx={{ color: '#1d4ed8', textAlign: 'center' }}>
            Add Faculty
          </Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate autoComplete="off">
            <TextField
              fullWidth
              label="Faculty Name"
              name="name"
              value={faculty.name}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Faculty Email"
              name="email"
              value={faculty.email}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              type="email"
              required
            />
            <TextField
              fullWidth
              label="Phone Number"
              name="phone"
              value={faculty.phone}
              onChange={handleChange}
              variant="outlined"
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              value={faculty.password}
              onChange={handleChange}
              type="password"
              variant="outlined"
              margin="normal"
              required
            />
            <Button
              variant="contained"
              type="submit"
              fullWidth
              sx={{ mt: 3, backgroundColor: '#2563eb' }}
            >
              Add Faculty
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
    </AdminLyout>
  );
};

export default AddFaculty;
