import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const FacultyDashboard = () => {
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [content, setContent] = useState('dashboard');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleMenuClick = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const handleMenuItemClick = (option) => {
    handleMenuClose();
    if (option === 'ManageExam') {
      navigate('/faculty/view-courses');
      // No further action required; courses are fetched inside FacultyViewCourses.jsx
    } else if (option === 'ViewSubmissions') {
      setContent('ViewSubmissions');
    } else if (option === 'Reports') {
      setContent('Reports');
    } else {
      setContent(option);
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/faculty/login');
  };

  // Only fetch courses for "ViewSubmissions" content, as before.
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/courses/faculty-courses', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCourses(res.data.courses);
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };

    if (content === 'ViewSubmissions') {
      fetchCourses();
    }
  }, [content]);

  return (
    <Box sx={{
      minHeight: '100vh',
      width: '100vw',
      background: '#23272c',
      color: '#fff',
      p: 0,
      m: 0
    }}>
      {/* Top Navigation Bar */}
      <AppBar position="static" sx={{ background: '#1565c0' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Faculty Dashboard
          </Typography>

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
            <MenuItem onClick={() => handleMenuItemClick('ManageExam')}>
              Manage Exam
            </MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('ViewSubmissions')}>
              View Submissions
            </MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('Reports')}>Reports</MenuItem>
          </Menu>

          {/* Logout Button */}
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content Area */}
      <Box sx={{ px: 5, py: 4, width: '100%', boxSizing: 'border-box' }}>
        {content === 'dashboard' && (
          <Typography variant="h5" sx={{ mt: 2 }}>
            Welcome to Faculty Dashboard
          </Typography>
        )}

        {content === 'ViewSubmissions' && (
          <>
            <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
              Evaluate Student Submissions
            </Typography>
            {loading ? (
              <CircularProgress sx={{ mt: 3 }} />
            ) : courses.length === 0 ? (
              <Typography sx={{ mt: 3 }}>No assigned courses found.</Typography>
            ) : (
              <Grid container spacing={3} sx={{ mt: 1 }}>
                {courses.map((course) => (
                  <Grid key={course.id} item xs={12} sm={6} md={4}>
                    <Card variant="outlined" sx={{ background: '#21232b', color: '#fff' }}>
                      <CardContent>
                        <Typography variant="h6">{course.name}</Typography>
                        <Typography variant="body2" color="gray">
                          Code: {course.course_code}
                        </Typography>
                        <Button
                          variant="contained"
                          sx={{ mt: 2, background: '#1976d2' }}
                          onClick={() => navigate(`/faculty/evaluate/${course.id}`)}
                        >
                          View Submissions
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </>
        )}

        {content === 'Reports' && (
          <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
            Performance Reports (Coming Soon)
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default FacultyDashboard;
