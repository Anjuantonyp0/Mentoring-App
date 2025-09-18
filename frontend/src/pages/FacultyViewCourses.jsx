import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Menu,
  MenuItem,
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const FacultyViewCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          'http://localhost:5000/api/courses/faculty-courses',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setCourses(res.data.courses || []);
      } catch (err) {
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Navbar handlers (like FacultyDashboard)
  const handleMenuClick = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };
  const handleMenuItemClick = (option) => {
    handleMenuClose();
    if (option === 'Dashboard') {
      navigate('/faculty/dashboard');
    } else if (option === 'ViewSubmissions') {
      navigate('/faculty/dashboard', { state: { open: 'ViewSubmissions' } });
    } else if (option === 'Reports') {
      navigate('/faculty/dashboard', { state: { open: 'Reports' } });
    }
  };
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/faculty/login');
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      width: '100vw',
      background: '#23272c',
      color: '#fff',
      p: 0,
      m: 0
    }}>
      {/* Faculty Navbar (copied/adapted from FacultyDashboard) */}
      <AppBar position="static" sx={{ background: '#1565c0' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>Faculty Dashboard</Typography>

          <Button
            color="inherit"
            onClick={handleMenuClick}
            endIcon={<ArrowDropDownIcon />}
          >
            Manage
          </Button>
          <Menu
            anchorEl={menuAnchorEl}
            open={Boolean(menuAnchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => handleMenuItemClick('Dashboard')}>
              Dashboard
            </MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('ViewSubmissions')}>
              View Submissions
            </MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('Reports')}>Reports</MenuItem>
          </Menu>

          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>

      {/* Content area */}
      <Box sx={{ px: 5, py: 4, width: '100%', boxSizing: 'border-box' }}>
        <Typography variant="h5" gutterBottom sx={{ color: "#fff", fontWeight: 600 }}>
          Manage Exams (Your Assigned Courses)
        </Typography>
        {loading ? (
          <Box sx={{ textAlign: 'center', mt: 12 }}>
            <CircularProgress />
          </Box>
        ) : courses.length === 0 ? (
          <Typography sx={{ mt: 7, textAlign: 'center' }}>No courses found.</Typography>
        ) : (
          <Grid container spacing={3} sx={{ px: { xs: 1, md: 2 } }}>
            {courses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card variant="outlined" sx={{ background: '#21232b', color: '#fff' }}>
                  <CardContent>
                    <Typography variant="h6" color="primary">{course.name}</Typography>
                    <Typography variant="body2" color="gray">
                      Code: {course.course_code}
                    </Typography>
                    <Typography variant="body2" sx={{ my: 0.5, fontSize: 13 }}>
                      {course.description}
                    </Typography>
                  </CardContent>
                  <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: "flex-end" }}>
                    <Button
                      variant="contained"
                      sx={{ background: '#1976d2' }}
                      onClick={() => navigate(`/faculty/view-courses/${course.id}`)}
                    >
                      Manage Exam
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default FacultyViewCourses;
