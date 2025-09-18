import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('token'); // remove JWT token if stored
    localStorage.removeItem('adminData'); // remove any stored admin info
    navigate('/');
  };

  return (
    <>
      {/* Top Navigation Bar */}
      <AppBar position="sticky">
        <Toolbar>
          {/* Branding / Home */}
          <Typography
            variant="h6"
            sx={{ flexGrow: 1, cursor: 'pointer' }}
            onClick={() => navigate('/admin/dashboard')}
          >
            Admin Dashboard
          </Typography>

          {/* Course Management */}
          <Button color="inherit" onClick={() => navigate('/admin/courses')}>
            Course
          </Button>

          {/* Student Management */}
          <Button color="inherit" onClick={() => navigate('/admin/students')}>
            Student
          </Button>

          {/* Faculty Management */}
          <Button color="inherit" onClick={() => navigate('/admin/faculties')}>
            Faculty
          </Button>

          {/* Logout */}
          <Button
            color="inherit"
            sx={{ fontWeight: 'bold', ml: 2 }}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Fixed Footer */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          width: '100%',
          backgroundColor: 'gray',
          color: 'white',
          textAlign: 'center',
          py: 1.5,
          fontSize: '14px',
          zIndex: 1200
        }}
      >
        © {new Date().getFullYear()} ICTAK. All rights reserved.
      </Box>
    </>
  );
};

export default Navbar;
