import React, { useState, useEffect } from 'react';
import AdminLayout from '../pages/AdminLayout'; // Assuming this path is correct
import axios from 'axios';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Snackbar,
  InputAdornment, // Added for search icon
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search'; // Added for search icon

// Base URLs for your API
const API_BASE_URL = 'http://localhost:5000/api';
const COURSES_API_URL = `${API_BASE_URL}/courses`;
const FACULTY_API_URL = `${API_BASE_URL}/v1/users/faculties`;

const ViewCourse = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState('');

  // --- NEW: State for search functionality ---
  const [searchQuery, setSearchQuery] = useState('');

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const getToken = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setSnackbarMessage('Authentication token missing. Please log in.');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      setError('No authentication token found');
      return null;
    }
    return token;
  };

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      if (!token) return;

      const res = await axios.get(`${COURSES_API_URL}/get-all-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(res.data.courses || []);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch courses';
      setError(errorMessage);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculties = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await axios.get(FACULTY_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculties(res.data.faculties || res.data || []);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch faculties';
      console.error('Fetch faculties error:', errorMessage, err.response);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchFaculties();
  }, []);

  const handleUpdate = (course) => {
    setSelectedCourse({ ...course });
    setSelectedFacultyId(course.Faculties && course.Faculties.length > 0 ? course.Faculties[0].id : '');
    setOpenDialog(true);
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }
    try {
      const token = getToken();
      if (!token) return;

      await axios.delete(`${COURSES_API_URL}/delete-course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSnackbarMessage('Course deleted successfully!');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      fetchCourses();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete course';
      setSnackbarMessage(`Error deleting course: ${errorMessage}`);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedCourse(null);
    setSelectedFacultyId('');
    setError(null);
  };

  const handleDialogChange = (e) => {
    const { name, value } = e.target;
    setSelectedCourse((prev) => ({ ...prev, [name]: value }));
  };

  const handleDialogSave = async () => {
    if (!selectedCourse) return;
    try {
      const token = getToken();
      if (!token) return;

      await axios.put(`${COURSES_API_URL}/update-course/${selectedCourse.id}`,
        {
          name: selectedCourse.name, // Updated to match state
          course_code: selectedCourse.course_code, // Updated to match state
          description: selectedCourse.description,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSnackbarMessage('Course updated successfully!');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);

      if (selectedFacultyId) {
        await axios.post(`${COURSES_API_URL}/assign-faculties/${selectedCourse.id}`,
          { facultyIds: [selectedFacultyId] },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSnackbarMessage((prev) => prev + ' Faculty assigned successfully!');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
      }

      fetchCourses();
      handleDialogClose();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update course or assign faculty';
      setSnackbarMessage(`Error: ${errorMessage}`);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      setError(errorMessage);
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };
  
  // --- NEW: Filtering logic for search ---
  const filteredCourses = courses.filter(course =>
    (course.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (course.course_code?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout>
      <Box sx={{ padding: '20px', backgroundColor: '#f9fafb', minHeight: 'calc(100vh - 64px - 40px)', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h5" gutterBottom align="center" sx={{ mb: 2, color: '#3f51b5' }}>
          Course List
        </Typography>
        
        {/* --- NEW: Search Bar --- */}
        <Box sx={{ mb: 4, maxWidth: '600px', width: '100%', mx: 'auto' }}>
          <TextField
            fullWidth
            variant="outlined"
            label="Search by Course Name or Code"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>Loading courses...</Typography>
          </Box>
        )}
        {error && !loading && (
          <Alert severity="error" sx={{ mt: 2, mx: 'auto', maxWidth: '80%' }}>
            {error}
          </Alert>
        )}
        
        {/* --- MODIFIED: Show message based on filtered results --- */}
        {!loading && !error && filteredCourses.length === 0 && (
          <Typography align="center" sx={{ mt: 4, color: 'text.secondary' }}>
            {searchQuery ? 'No courses match your search.' : 'No courses available.'}
          </Typography>
        )}

        {/* --- MODIFIED: Map over filteredCourses and fix layout shrink --- */}
        {!loading && !error && filteredCourses.length > 0 && (
          <Grid 
            container 
            spacing={3} 
            sx={{ 
              maxWidth: '95%', 
              mx: 'auto', 
              flexGrow: 1 // Prevents screen from shrinking on filter
            }}
          >
            {filteredCourses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card elevation={4} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" color="primary" gutterBottom sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {course.name}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Code:</strong> {course.course_code}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical' }}>
                      <strong>Description:</strong> {course.description || 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Status:</strong> {course.is_active ? 'Active' : 'Inactive'}
                    </Typography>
                    {course.Faculties && course.Faculties.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Assigned Faculties:
                        </Typography>
                        {course.Faculties.map((faculty) => (
                          <Typography key={faculty.id} variant="caption" display="block">
                            - {faculty.name} ({faculty.email})
                          </Typography>
                        ))}
                      </Box>
                    )}
                    {(!course.Faculties || course.Faculties.length === 0) && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        No faculties assigned.
                      </Typography>
                    )}
                  </CardContent>
                  <Box sx={{ p: 2, pt: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                      <Button variant="contained" color="primary" onClick={() => handleUpdate(course)} sx={{ flexGrow: 1 }}>
                        Update
                      </Button>
                      <Button variant="outlined" color="error" onClick={() => handleDelete(course.id)} sx={{ flexGrow: 1 }}>
                        Delete
                      </Button>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Update/Assign Dialog */}
      <Dialog open={openDialog} onClose={handleDialogClose} fullWidth maxWidth="sm">
        <DialogTitle>Update Course and Assign Faculty</DialogTitle>
        {selectedCourse && (
          <DialogContent dividers>
            <TextField margin="normal" fullWidth label="Course Name" name="name" value={selectedCourse.name || ''} onChange={handleDialogChange} required />
            <TextField margin="normal" fullWidth label="Course Code" name="course_code" value={selectedCourse.course_code || ''} onChange={handleDialogChange} required />
            <TextField margin="normal" fullWidth label="Description" name="description" multiline rows={3} value={selectedCourse.description || ''} onChange={handleDialogChange} />
            <TextField margin="normal" select fullWidth label="Assign Faculty" value={selectedFacultyId} onChange={(e) => setSelectedFacultyId(e.target.value)} helperText="Select a faculty to assign (this will override previous assignment if any)">
              <MenuItem value=""><em>None</em></MenuItem>
              {faculties.map((faculty) => (<MenuItem key={faculty.id} value={faculty.id}>{faculty.name} ({faculty.email})</MenuItem>))}
            </TextField>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={handleDialogClose} color="secondary">Cancel</Button>
          <Button onClick={handleDialogSave} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar and Footer */}
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
      
      <Box component="footer" sx={{ textAlign: 'center', py: 2, backgroundColor: '#333', color: 'white', fontSize: '14px', width: '100%', mt: 'auto' }}>
        © {new Date().getFullYear()} ICTAK. All rights reserved.
      </Box>
    </AdminLayout>
  );
};

export default ViewCourse;