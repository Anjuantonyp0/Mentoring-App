// src/pages/CourseManagement.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  MenuItem,
  Chip,
  Select,
  InputLabel,
  FormControl,
  Alert,
  Checkbox,
  ListItemText,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminLayout from './AdminLayout';
import axios from 'axios';

const API_COURSES = 'http://localhost:5000/api/courses/get-all-courses';
const API_FACULTIES = 'http://localhost:5000/api/v1/users/faculties';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [nameFilter, setNameFilter] = useState('');

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);

  const [courseForm, setCourseForm] = useState({
    name: '',
    course_code: '',
    description: '',
    is_active: true,
  });
  const [editingId, setEditingId] = useState(null);

  const [actionError, setActionError] = useState('');
  const [actionStatus, setActionStatus] = useState('');

  // faculties list for assignment
  const [faculties, setFaculties] = useState([]);
  const [assignCourseId, setAssignCourseId] = useState(null);
  const [selectedFacultyIds, setSelectedFacultyIds] = useState([]);

  const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  /* ----------------------------- Data fetching ----------------------------- */
  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_COURSES);
      setCourses(res.data?.courses || []);
    } catch {
      setCourses([]);
    }
    setLoading(false);
  };

  const fetchFaculties = async () => {
    try {
      const res = await axios.get(API_FACULTIES, { headers: getAuthHeader() });
      // ✅ normalize IDs to numbers so selection matches MenuItem values
      const list = (res.data?.faculties || []).map((f) => ({
        ...f,
        id: Number(f.id),
      }));
      setFaculties(list);
    } catch {
      setFaculties([]);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchFaculties();
  }, []);

  /* --------------------------------- Filters -------------------------------- */
  const filteredCourses = courses.filter((c) =>
    (c.name || '').toLowerCase().includes(nameFilter.toLowerCase())
  );

  /* --------------------------------- Dialogs -------------------------------- */
  const openAdd = () => {
    setActionError('');
    setCourseForm({ name: '', course_code: '', description: '', is_active: true });
    setOpenAddDialog(true);
  };

  const openEdit = (course) => {
    setActionError('');
    setCourseForm({
      name: course.name || '',
      course_code: course.course_code || '',
      description: course.description || '',
      is_active: !!course.is_active,
    });
    setEditingId(course.id);
    setOpenEditDialog(true);
  };

  const openAssign = async (course) => {
    setActionError('');
    setAssignCourseId(course.id);
    setSelectedFacultyIds([]);
    try {
      // fetch current assignments for this course
      const res = await axios.get(
        `http://localhost:5000/api/courses/${course.id}/with-faculties`,
        { headers: getAuthHeader() }
      );
      // ✅ ensure selected values are numbers
      const current = (res.data?.course?.Faculties || []).map((f) => Number(f.id));
      setSelectedFacultyIds(current);
    } catch {
      // keep default empty selection
    }
    setOpenAssignDialog(true);
  };

  const handleDialogClose = () => {
    setOpenAddDialog(false);
    setOpenEditDialog(false);
    setOpenAssignDialog(false);
    setEditingId(null);
    setAssignCourseId(null);
    setSelectedFacultyIds([]);
  };

  /* --------------------------------- Form ops ------------------------------- */
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setCourseForm((f) => ({ ...f, [name]: value }));
  };

  const handleAddCourse = async () => {
    setActionError('');
    setActionStatus('');
    try {
      await axios.post(
        `http://localhost:5000/api/courses/create-course`,
        {
          name: courseForm.name,
          course_code: courseForm.course_code,
          description: courseForm.description,
          is_active: !!courseForm.is_active,
        },
        { headers: getAuthHeader() }
      );
      setOpenAddDialog(false);
      setActionStatus('Course added.');
      fetchCourses();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Add course failed');
    }
  };

  const handleSaveEdit = async () => {
    setActionError('');
    setActionStatus('');
    try {
      await axios.put(
        `http://localhost:5000/api/courses/update-course/${editingId}`,
        {
          name: courseForm.name,
          course_code: courseForm.course_code,
          description: courseForm.description,
          is_active: !!courseForm.is_active,
        },
        { headers: getAuthHeader() }
      );
      setOpenEditDialog(false);
      setEditingId(null);
      setActionStatus('Course updated.');
      fetchCourses();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Delete this course?')) return;
    setActionError('');
    setActionStatus('');
    try {
      await axios.delete(`http://localhost:5000/api/courses/delete-course/${courseId}`, {
        headers: getAuthHeader(),
      });
      setActionStatus('Course deleted.');
      fetchCourses();
    } catch {
      setActionError('Delete failed');
    }
  };

  /* --------------------------- Assign faculties ops ------------------------- */
  const handleSaveAssign = async () => {
    setActionError('');
    setActionStatus('');
    try {
      await axios.post(
        `http://localhost:5000/api/courses/${assignCourseId}/assign-faculties`,
        { facultyIds: selectedFacultyIds }, // already numbers
        { headers: getAuthHeader() }
      );
      setOpenAssignDialog(false);
      setAssignCourseId(null);
      setSelectedFacultyIds([]);
      setActionStatus('Faculties assigned.');
      // Optional: refetch courses if you later display assigned faculty badges
      // await fetchCourses();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Assign faculty failed');
    }
  };

  /* --------------------------------- Render -------------------------------- */
  return (
    <AdminLayout>
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          background: '#f3f4f7',
          overflow: 'auto',
          p: 4,
          boxSizing: 'border-box',
        }}
      >
        <Typography variant="h4" sx={{ mb: 3, color: '#1565c0', fontWeight: 600 }}>
          Course Management
        </Typography>

        {/* Toolbar */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <TextField
            label="Filter by Name"
            size="small"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            sx={{ width: 240, background: '#fff' }}
          />
          <Button variant="contained" color="primary" onClick={openAdd}>
            + Add Course
          </Button>
        </Box>

        {/* Status / Error */}
        {actionStatus ? (
          <Alert sx={{ mb: 2 }} severity="success">
            {actionStatus}
          </Alert>
        ) : null}
        {actionError ? (
          <Alert sx={{ mb: 2 }} severity="error">
            {actionError}
          </Alert>
        ) : null}

        {/* Courses Grid */}
        {loading ? (
          <CircularProgress sx={{ my: 5 }} />
        ) : filteredCourses.length === 0 ? (
          <Typography>No courses found.</Typography>
        ) : (
          <Grid container spacing={2}>
            {filteredCourses.map((course) => (
              <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={course.id}>
                <Card
                  sx={{
                    background: '#f6fcff',
                    p: 2,
                    height: 260, // ✅ fixed equal height for all cards
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <CardContent
                    sx={{
                      flexGrow: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      p: 0,
                    }}
                  >
                    <Typography variant="h6" gutterBottom noWrap>
                      {course.name}
                    </Typography>

                    <Typography variant="body2" noWrap>
                      Code: {course.course_code}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        mt: 0.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 3, // ✅ cap description to 3 lines
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Description: {course.description || '-'}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 0.5 }} noWrap>
                      Status: {course.is_active ? 'Active' : 'Inactive'}
                    </Typography>
                  </CardContent>

                  <Box
                    sx={{
                      display: 'flex',
                      gap: 1,
                      mt: 'auto',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Button size="small" variant="outlined" onClick={() => openEdit(course)}>
                      <EditIcon fontSize="small" />&nbsp;Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(course.id)}
                    >
                      <DeleteIcon fontSize="small" />&nbsp;Delete
                    </Button>
                    <Button size="small" variant="contained" onClick={() => openAssign(course)}>
                      Assign Faculty
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* ============================ Add Dialog ============================ */}
        <Dialog open={openAddDialog} onClose={handleDialogClose} maxWidth="sm" fullWidth>
          <DialogTitle>Add Course</DialogTitle>
          <DialogContent dividers>
            <TextField
              name="name"
              label="Name"
              fullWidth
              margin="dense"
              value={courseForm.name}
              onChange={handleFormChange}
            />
            <TextField
              name="course_code"
              label="Course Code"
              fullWidth
              margin="dense"
              value={courseForm.course_code}
              onChange={handleFormChange}
            />
            <TextField
              name="description"
              label="Description"
              fullWidth
              margin="dense"
              multiline
              rows={3}
              value={courseForm.description}
              onChange={handleFormChange}
            />
            <TextField
              name="is_active"
              select
              label="Status"
              fullWidth
              margin="dense"
              value={String(courseForm.is_active)}
              onChange={(e) =>
                setCourseForm((f) => ({ ...f, is_active: e.target.value === 'true' }))
              }
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose}>Cancel</Button>
            <Button variant="contained" onClick={handleAddCourse}>
              Add
            </Button>
          </DialogActions>
        </Dialog>

        {/* ============================ Edit Dialog =========================== */}
        <Dialog open={openEditDialog} onClose={handleDialogClose} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Course</DialogTitle>
          <DialogContent dividers>
            <TextField
              name="name"
              label="Name"
              fullWidth
              margin="dense"
              value={courseForm.name}
              onChange={handleFormChange}
            />
            <TextField
              name="course_code"
              label="Course Code"
              fullWidth
              margin="dense"
              value={courseForm.course_code}
              onChange={handleFormChange}
            />
            <TextField
              name="description"
              label="Description"
              fullWidth
              margin="dense"
              multiline
              rows={3}
              value={courseForm.description}
              onChange={handleFormChange}
            />
            <TextField
              name="is_active"
              select
              label="Status"
              fullWidth
              margin="dense"
              value={String(courseForm.is_active)}
              onChange={(e) =>
                setCourseForm((f) => ({ ...f, is_active: e.target.value === 'true' }))
              }
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveEdit}>
              Save
            </Button>
          </DialogActions>
        </Dialog>

        {/* ========================= Assign Faculty Dialog ==================== */}
        <Dialog open={openAssignDialog} onClose={handleDialogClose} maxWidth="sm" fullWidth>
          <DialogTitle>Assign Faculties</DialogTitle>
          <DialogContent dividers>
            <FormControl fullWidth margin="dense">
              <InputLabel id="faculty-multi-label">Select Faculties</InputLabel>
              <Select
                labelId="faculty-multi-label"
                multiple
                value={selectedFacultyIds}
                label="Select Faculties"
                onChange={(e) => {
                  const value = e.target.value || [];
                  // ✅ coerce all selected values to numbers
                  setSelectedFacultyIds(value.map((v) => Number(v)));
                }}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((id) => {
                      const f = faculties.find((ff) => ff.id === id);
                      return <Chip key={id} label={f ? f.name : id} />;
                    })}
                  </Box>
                )}
              >
                {faculties.map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {/* ✅ visible checkmark for existing/selected */}
                    <Checkbox checked={selectedFacultyIds.indexOf(f.id) > -1} />
                    <ListItemText primary={`${f.name} — ${f.email}`} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              Note: This replaces the current faculty assignment for this course with the selected
              list.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveAssign}>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
};

export default CourseManagement;
