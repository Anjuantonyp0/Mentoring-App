import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import { 
    Grid, 
    Typography, 
    Paper,
    Box
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import GroupIcon from '@mui/icons-material/Group';
import ClassIcon from '@mui/icons-material/Class';

const AdminDashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        courses: [],
        totalCourses: 0,
        totalFaculty: 0,
        totalStudents: 0
    });

    const mainContainerStyle = {
        minHeight: '100vh',
        backgroundColor: '#f9fbfd' // light background
    };

    const contentStyle = {
        minHeight: 'calc(100vh - 64px)',
        marginTop: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        width: '100vw'
    };

    // Base card style
    const cardStyle = {
        width: '100%',
        height: '250px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        borderRadius: '20px',
        color: '#fff',
        boxShadow: '0 6px 15px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease',
        '&:hover': {
            transform: 'translateY(-8px) scale(1.03)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
        }
    };

    // Specific card themes
    const courseCard = {
        ...cardStyle,
        background: 'linear-gradient(135deg, #42a5f5 0%, #90caf9 100%)'
    };

    const facultyCard = {
        ...cardStyle,
        background: 'linear-gradient(135deg, #66bb6a 0%, #a5d6a7 100%)'
    };

    const studentCard = {
        ...cardStyle,
        background: 'linear-gradient(135deg, #ffca28 0%, #ffe082 100%)',
        color: '#333'
    };

    const iconStyle = {
        fontSize: '56px',
        marginBottom: '16px'
    };

    const numberStyle = {
        fontSize: '48px',
        fontWeight: 'bold',
        marginBottom: '8px'
    };

    const labelStyle = {
        fontSize: '18px',
        textAlign: 'center'
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coursesRes, facultyRes, studentsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/courses/get-all-courses'),
                    axios.get('http://localhost:5000/api/v1/users/faculties'),
                    axios.get('http://localhost:5000/api/students/get-all-students')
                ]);

                setDashboardData({
                    courses: coursesRes.data?.courses || [],
                    totalCourses: coursesRes.data?.courses?.length || 0,
                    totalFaculty: facultyRes.data?.faculties?.length || 0,
                    totalStudents: studentsRes.data?.students?.length || 0
                });
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    return (
        <Box sx={{ ...mainContainerStyle }}>
            <Navbar />
            <Box sx={{ ...contentStyle }}>
                <Grid container spacing={4} justifyContent="center">
                    
                    {/* Courses Card */}
                    <Grid item xs={12} sm={6} md={4}>
                        <Paper sx={courseCard}>
                            <ClassIcon sx={{ ...iconStyle, color: '#fff' }} />
                            <Typography sx={{ ...numberStyle, color: '#fff' }}>
                                {dashboardData.totalCourses}
                            </Typography>
                            <Typography sx={{ ...labelStyle, color: '#f0f8ff' }}>
                                Total Courses
                            </Typography>
                        </Paper>
                    </Grid>

                    {/* Faculty Card */}
                    <Grid item xs={12} sm={6} md={4}>
                        <Paper sx={facultyCard}>
                            <GroupIcon sx={{ ...iconStyle, color: '#fff' }} />
                            <Typography sx={{ ...numberStyle, color: '#fff' }}>
                                {dashboardData.totalFaculty}
                            </Typography>
                            <Typography sx={{ ...labelStyle, color: '#e8f5e9' }}>
                                Total Faculty
                            </Typography>
                        </Paper>
                    </Grid>

                    {/* Students Card */}
                    <Grid item xs={12} sm={6} md={4}>
                        <Paper sx={studentCard}>
                            <SchoolIcon sx={{ ...iconStyle, color: '#f57f17' }} />
                            <Typography sx={{ ...numberStyle, color: '#f57f17' }}>
                                {dashboardData.totalStudents}
                            </Typography>
                            <Typography sx={{ ...labelStyle, color: '#5d4037' }}>
                                Total Students
                            </Typography>
                        </Paper>
                    </Grid>
                // src/pages/AdminDashboard.jsx
// inside the main return(), BELOW the 3 stat cards Grid
<Grid container spacing={3} sx={{ mt: 2 }}>
  <Grid item xs={12}>
    <Typography variant="h6" sx={{ mb: 1 }}>
      Courses
    </Typography>
  </Grid>

  {dashboardData.courses.map((course) => (
    <Grid key={course.id} item xs={12} sm={6} md={4}>
      <Paper sx={{ p: 2, borderRadius: 2, background: '#fff' }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          {course.name}
        </Typography>
        <Typography variant="body2" sx={{ color: 'gray', mb: 1 }}>
          Code: {course.course_code}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <a
            href={`/admin/course/${course.id}/submissions`}
            style={{
              textDecoration: 'none',
              padding: '6px 12px',
              borderRadius: 6,
              background: '#1976d2',
              color: '#fff',
              fontWeight: 600
            }}
          >
            View Submissions
          </a>
        </Box>
      </Paper>
    </Grid>
  ))}
</Grid>


                </Grid>
                
            </Box>
        </Box>
    );
};

export default AdminDashboard;
