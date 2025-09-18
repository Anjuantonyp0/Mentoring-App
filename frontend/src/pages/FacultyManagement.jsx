// src/pages/FacultyManagement.jsx
import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminLayout from './AdminLayout';
import axios from 'axios';

const API_FACULTIES = "http://localhost:5000/api/v1/users/faculties";

const FacultyManagement = () => {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [facultyForm, setFacultyForm] = useState({
    name: '', email: '', phone: '', password: ''
  });
  const [editingId, setEditingId] = useState(null);

  const fetchFaculties = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(API_FACULTIES, { headers: { Authorization: `Bearer ${token}` } });
      setFaculties(res.data.faculties || []);
    } catch {
      setFaculties([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchFaculties(); }, []);

  const filteredFaculties = faculties.filter(
    f => (f.name || '').toLowerCase().includes(nameFilter.toLowerCase())
  );

  const openAdd = () => {
    setFacultyForm({ name: '', email: '', phone: '', password: '' });
    setOpenAddDialog(true);
  };

  const openEdit = (faculty) => {
    setFacultyForm({
      name: faculty.name,
      email: faculty.email,
      phone: faculty.phone,
      password: ''
    });
    setEditingId(faculty.id);
    setOpenEditDialog(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFacultyForm(f => ({ ...f, [name]: value }));
  };

  const handleAddFaculty = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/v1/users/add-faculty`, facultyForm, { headers: { Authorization: `Bearer ${token}` }});
      setOpenAddDialog(false);
      fetchFaculties();
    } catch (err) {
      console.error("Add faculty failed", err);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/v1/users/faculties/update/${editingId}`, facultyForm, { headers: { Authorization: `Bearer ${token}` }});
      setOpenEditDialog(false);
      setEditingId(null);
      fetchFaculties();
    } catch (err) {
      console.error("Update faculty failed", err);
    }
  };

  const handleDelete = async (facultyId) => {
    if (!window.confirm('Delete this faculty?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/v1/users/faculties/delete/${facultyId}`, { headers: { Authorization: `Bearer ${token}` }});
      fetchFaculties();
    } catch (err) {
      console.error("Delete faculty failed", err);
    }
  };

  const handleDialogClose = () => {
    setOpenAddDialog(false);
    setOpenEditDialog(false);
    setEditingId(null);
  };

  return (
    <AdminLayout>
    <Box sx={{ height: '100vh', width: '100vw', background: '#f3f4f7', overflow: 'auto', p: 4 }}>
      <Typography variant="h4" sx={{ mb: 3, color: "#1565c0", fontWeight: 600 }}>
        Faculty Management
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          label="Filter by Name"
          size="small"
          value={nameFilter}
          onChange={e => setNameFilter(e.target.value)}
          sx={{ width: 220 }}
        />
        <Button variant="contained" color="primary" onClick={openAdd}>
          + Add Faculty
        </Button>
      </Box>
      {loading ? <CircularProgress sx={{ my: 5 }} /> :
        filteredFaculties.length === 0 ? <Typography>No faculty found.</Typography> :
        <Grid container spacing={2}>
          {filteredFaculties.map(faculty => (
            <Grid item xs={12} sm={6} md={4} key={faculty.id}>
              <Card sx={{ background: '#f6fcff', p: 2 }}>
                <CardContent>
                  <Typography variant="h6">{faculty.name}</Typography>
                  <Typography variant="body2">Email: {faculty.email}</Typography>
                  <Typography variant="body2">Phone: {faculty.phone}</Typography>
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button size="small" variant="outlined" onClick={() => openEdit(faculty)}><EditIcon fontSize="small" /> Edit</Button>
                    <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(faculty.id)}><DeleteIcon fontSize="small" /> Delete</Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      }

      {/* Add Dialog */}
      <Dialog open={openAddDialog} onClose={handleDialogClose} maxWidth="xs" fullWidth>
        <DialogTitle>Add Faculty</DialogTitle>
        <DialogContent>
          <TextField name="name" label="Name" fullWidth margin="dense" value={facultyForm.name} onChange={handleFormChange} />
          <TextField name="email" label="Email" fullWidth margin="dense" value={facultyForm.email} onChange={handleFormChange} />
          <TextField name="phone" label="Phone" fullWidth margin="dense" value={facultyForm.phone} onChange={handleFormChange} />
          <TextField name="password" label="Password" fullWidth margin="dense" value={facultyForm.password} onChange={handleFormChange} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button variant="contained" onClick={handleAddFaculty}>Add</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={openEditDialog} onClose={handleDialogClose} maxWidth="xs" fullWidth>
        <DialogTitle>Edit Faculty</DialogTitle>
        <DialogContent>
          <TextField name="name" label="Name" fullWidth margin="dense" value={facultyForm.name} onChange={handleFormChange} />
          <TextField name="email" label="Email" fullWidth margin="dense" value={facultyForm.email} onChange={handleFormChange} />
          <TextField name="phone" label="Phone" fullWidth margin="dense" value={facultyForm.phone} onChange={handleFormChange} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
    </AdminLayout>
  );
};

export default FacultyManagement;
