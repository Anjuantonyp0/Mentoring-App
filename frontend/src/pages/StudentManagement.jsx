import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField,
  MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Input
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AdminLayout from './AdminLayout';
import axios from 'axios';

const API_STUDENTS = "http://localhost:5000/api/students/get-all-students";
const API_COURSES = "http://localhost:5000/api/courses";

const StudentManagement = () => {
  // State
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openExcelDialog, setOpenExcelDialog] = useState(false);
  const [studentForm, setStudentForm] = useState({
    name: '', email: '', phone: '', course_code: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [excelCourse, setExcelCourse] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [actionError, setActionError] = useState('');

  // Fetch all courses and students on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_COURSES}/get-all-courses`);
        setCourses(res.data.courses || res.data || []);
      } catch {
        setCourses([]);
      }
    };
    const fetchStudents = async () => {
      setLoading(true); setActionError('');
      try {
        const res = await axios.get(API_STUDENTS);
        setStudents(res.data.students || res.data || []);
      } catch {
        setActionError("Failed to load students.");
      }
      setLoading(false);
    };
    fetchCourses();
    fetchStudents();
  }, []);

  // Filtering & sorting
  let filtered = students.filter(
    s =>
      (s.name || '').toLowerCase().includes(nameFilter.toLowerCase()) &&
      (courseFilter === '' || s.course_code === courseFilter)
  ).sort((a, b) => {
    if (courseFilter) return (a.name || '').localeCompare(b.name || '');
    return (a.course_code || '').localeCompare(b.course_code || '') || (a.name || '').localeCompare(b.name || '');
  });

  // Modal helpers
  const openAdd = () => {
    setStudentForm({ name: '', email: '', phone: '', course_code: courses[0]?.course_code || '' });
    setOpenAddDialog(true);
    setEditingId(null);
  };
  const openEdit = (student) => {
    setStudentForm({
      name: student.name,
      email: student.email,
      phone: student.phone,
      course_code: student.course_code,
    });
    setEditingId(student.id);
    setOpenEditDialog(true);
  };
  const openExcel = () => {
    setExcelFile(null); setExcelCourse(courses[0]?.course_code || ''); setOpenExcelDialog(true);
  };

  // Form handlers
  const handleFormChange = (e) =>
    setStudentForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // Fetch students (for refresh)
  const reloadStudents = async () => {
    setLoading(true); setActionError('');
    try {
      const res = await axios.get(API_STUDENTS);
      setStudents(res.data.students || res.data || []);
    } catch {
      setActionError("Failed to load students.");
    }
    setLoading(false);
  };

  // CRUD
  const handleAddStudent = async () => {
    setActionStatus('Adding...'); setActionError('');
    try {
      await axios.post(`http://localhost:5000/api/students/add`, {
        ...studentForm,
      });
      setOpenAddDialog(false);
      reloadStudents();
    } catch (err) {
      setActionError(err.response?.data?.message || "Add student failed");
    }
    setActionStatus('');
  };

  const handleSaveEdit = async () => {
    setActionStatus('Updating...'); setActionError('');
    try {
      await axios.put(`http://localhost:5000/api/students/update/${editingId}`, { ...studentForm });
      setOpenEditDialog(false);
      setEditingId(null);
      reloadStudents();
    } catch (err) {
      setActionError(err.response?.data?.message || "Update failed");
    }
    setActionStatus('');
  };

  const handleDeleteStudent = async (student) => {
    if (!window.confirm('Delete this student from their course?')) return;
    setActionStatus('Deleting...'); setActionError('');
    try {
      await axios.delete(
        `http://localhost:5000/api/students/remove/${student.id}/${student.course_code}`
      );
      reloadStudents();
    } catch {
      setActionError("Delete failed");
    }
    setActionStatus('');
  };

  // Excel upload
  const handleFileChange = (e) => setExcelFile(e.target.files[0]);
  const handleExcelCourseChange = (e) => setExcelCourse(e.target.value);

  const handleExcelSubmit = async () => {
    if (!excelFile || !excelCourse) return;
    setActionStatus('Uploading...'); setActionError('');
    try {
      const formData = new FormData();
      formData.append('file', excelFile);
      formData.append('course_code', excelCourse);
      await axios.post(`http://localhost:5000/api/students/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setOpenExcelDialog(false);
      setExcelFile(null);
      reloadStudents();
    } catch (err) {
      setActionError(err.response?.data?.message || "Excel upload failed");
    }
    setActionStatus('');
  };

  const handleDialogClose = () => {
    setOpenAddDialog(false); setOpenEditDialog(false); setOpenExcelDialog(false);
    setStudentForm({ name: '', email: '', phone: '', course_code: courses[0]?.course_code || '' });
    setEditingId(null); setActionError('');
    setExcelCourse(courses[0]?.course_code || '');
  };

  return (
    <AdminLayout>
      <Box
        sx={{
          height: '100vh',
          width: '100vw',
          background: '#f3f4f7',
          overflow: 'auto',
          p: 0,
          m: 0,
        }}
      >
        <Box sx={{ maxWidth: '1800px', margin: '0 auto', p: 4 }}>
          <Typography variant="h4" sx={{ mb: 3, color: "#1565c0", fontWeight: 600 }}>
            Student Management
          </Typography>
          {/* Filter and add buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <TextField
              label="Filter by Name" size="small" value={nameFilter}
              onChange={e => setNameFilter(e.target.value)} sx={{ width: 220 }}
            />
            <TextField
              label="Filter by Course" size="small" select
              value={courseFilter} onChange={e => setCourseFilter(e.target.value)} sx={{ width: 200 }}
            >
              <MenuItem value="">All</MenuItem>
              {courses.map(c => (
                <MenuItem key={c.course_code || c.id} value={c.course_code || c.id}>
                  {(c.course_code ?? c.id) + " - " + (c.name || '')}
                </MenuItem>
              ))}
            </TextField>
            <Button variant="contained" color="primary" onClick={openAdd} sx={{ ml: 2 }}>
              + Add Student
            </Button>
            <Button variant="outlined" color="primary" startIcon={<UploadFileIcon />} onClick={openExcel}>
              Upload Excel
            </Button>
          </Box>
          {/* Students list */}
          {loading ? (
            <CircularProgress sx={{ my: 5 }} />
          ) : filtered.length === 0 ? (
            <Typography>No students found.</Typography>
          ) : (
            <Grid container spacing={2}>
              {filtered.map((s) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={s.id}>
                  <Card variant="outlined" sx={{ background: '#f6fcff', p: 2 }}>
                    <CardContent>
                      <Typography variant="h6">{s.name}</Typography>
                      <Typography variant="body2">Email: {s.email}</Typography>
                      <Typography variant="body2">Phone: {s.phone}</Typography>
                      <Typography variant="body2">Course: {s.course_code}</Typography>
                      <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => openEdit(s)}>
                          <EditIcon fontSize="small" /> Edit
                        </Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteStudent(s)}>
                          <DeleteIcon fontSize="small" /> Delete
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
          {actionStatus && <Typography sx={{ mt: 2, color: "#1976d2" }}>{actionStatus}</Typography>}
          {actionError && <Typography sx={{ mt: 2, color: "red" }}>{actionError}</Typography>}

          {/* Add Student Dialog */}
          <Dialog open={openAddDialog} onClose={handleDialogClose} maxWidth="xs" fullWidth>
            <DialogTitle>Add Student</DialogTitle>
            <DialogContent>
              <TextField name="name" label="Name" fullWidth margin="dense" value={studentForm.name} onChange={handleFormChange} />
              <TextField name="email" label="Email" fullWidth margin="dense" value={studentForm.email} onChange={handleFormChange} />
              <TextField name="phone" label="Phone" fullWidth margin="dense" value={studentForm.phone} onChange={handleFormChange} />
              <TextField name="course_code" select label="Course" fullWidth margin="dense" value={studentForm.course_code} onChange={handleFormChange}>
                {courses.map((c) => (
                  <MenuItem key={c.course_code || c.id} value={c.course_code || c.id}>{(c.course_code ?? c.id) + " - " + (c.name || '')}</MenuItem>
                ))}
              </TextField>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDialogClose}>Cancel</Button>
              <Button variant="contained" onClick={handleAddStudent}>Add</Button>
            </DialogActions>
          </Dialog>

          {/* Edit Student Dialog */}
          <Dialog open={openEditDialog} onClose={handleDialogClose} maxWidth="xs" fullWidth>
            <DialogTitle>Update Student</DialogTitle>
            <DialogContent>
              <TextField name="name" label="Name" fullWidth margin="dense" value={studentForm.name} onChange={handleFormChange} />
              <TextField name="email" label="Email" fullWidth margin="dense" value={studentForm.email} onChange={handleFormChange} />
              <TextField name="phone" label="Phone" fullWidth margin="dense" value={studentForm.phone} onChange={handleFormChange} />
              <TextField name="course_code" select label="Course" fullWidth margin="dense" value={studentForm.course_code} onChange={handleFormChange}>
                {courses.map((c) => (
                  <MenuItem key={c.course_code || c.id} value={c.course_code || c.id}>{(c.course_code ?? c.id) + " - " + (c.name || '')}</MenuItem>
                ))}
              </TextField>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDialogClose}>Cancel</Button>
              <Button variant="contained" onClick={handleSaveEdit}>Save</Button>
            </DialogActions>
          </Dialog>

          {/* Excel Upload Dialog */}
          <Dialog open={openExcelDialog} onClose={handleDialogClose} maxWidth="xs" fullWidth>
            <DialogTitle>Upload Excel Sheet</DialogTitle>
            <DialogContent>
              <Box sx={{ my: 2 }}>
                <Input type="file" onChange={handleFileChange} />
                {excelFile && <Typography sx={{ fontSize: 13, mt: 1 }}>Selected File: {excelFile.name}</Typography>}
                <TextField
                  select
                  label="Assign Course to Uploaded Students"
                  fullWidth
                  margin="dense"
                  value={excelCourse}
                  onChange={handleExcelCourseChange}
                  sx={{ mt: 2 }}
                >
                  {courses.map((c) => (
                    <MenuItem key={c.course_code || c.id} value={c.course_code || c.id}>
                      {(c.course_code ?? c.id) + " - " + (c.name || '')}
                    </MenuItem>
                  ))}
                </TextField>
                <Typography variant="body2" color="secondary" sx={{ mt: 2 }}>
                  Note: The Excel file must have columns: <b>Name, Email, Phone</b>. All uploaded students will be assigned to the selected course.
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDialogClose}>Cancel</Button>
              <Button variant="contained" onClick={handleExcelSubmit} disabled={!excelFile || !excelCourse}>Submit</Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
    </AdminLayout>
  );
};

export default StudentManagement;
