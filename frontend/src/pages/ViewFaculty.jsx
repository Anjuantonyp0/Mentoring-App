import React, { useState, useEffect } from 'react';
import AdminLayout from '../pages/AdminLayout';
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
} from '@mui/material';

const API_URL = 'http://localhost:5000/api/v1/users';

const ViewFaculty = () => {
  const [faculties, setFaculties] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const fetchFaculties = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/faculties`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculties(res.data.faculties || []);
    } catch (err) {
      console.error('Error fetching faculties:', err);
      setFaculties([]);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const handleUpdate = (faculty) => {
    setSelectedFaculty({ ...faculty });
    setSelectedId(faculty.id);
    setOpenDialog(true);
  };

  const handleDelete = async (facultyId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/faculties/delete/${facultyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFaculties();
    } catch (err) {
      console.error('Error deleting faculty:', err);
    }
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedFaculty(null);
    setSelectedId(null);
  };

  const handleDialogChange = (e) => {
    const { name, value } = e.target;
    setSelectedFaculty((prev) => ({ ...prev, [name]: value }));
  };

  const handleDialogSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const updatedData = {
      name: selectedFaculty.name,
      email: selectedFaculty.email,
      phone: selectedFaculty.phone,
    };
      await axios.put(`${API_URL}/faculties/update/${selectedId}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFaculties();
      handleDialogClose();
    } catch (err) {
      console.error('Error updating faculty:', err);
    }
  };

  return (
    <AdminLayout>
      <Box
        sx={{
          width: '100vw',
          minHeight: 'calc(100vh - 64px)',
          backgroundColor: '#f9fafb',
          px: 2,
          py: 3,
        }}
      >
        <Typography variant="h5" gutterBottom align="center">
          Faculty List
        </Typography>

        <Grid container spacing={2} sx={{ maxWidth: '95%', ml: { xs: '5px', sm: '30px', md: '60px' } }}>
          {faculties.map((faculty) => (
            <Grid item xs={12} sm={6} md={4} key={faculty.id}>
              <Card elevation={3} sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 220 }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {faculty.name}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Email:</strong> {faculty.email}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Phone:</strong> {faculty.phone}
                  </Typography>
                </CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Button variant="contained" color="primary" onClick={() => handleUpdate(faculty)}>
                    Update
                  </Button>
                  <Button variant="outlined" color="error" onClick={() => handleDelete(faculty.id)}>
                    Delete
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Dialog open={openDialog} onClose={handleDialogClose} fullWidth maxWidth="sm">
        <DialogTitle>Update Faculty</DialogTitle>
        <DialogContent dividers>
          <TextField
            margin="normal"
            fullWidth
            label="Name"
            name="name"
            value={selectedFaculty?.name || ''}
            onChange={handleDialogChange}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Email"
            name="email"
            value={selectedFaculty?.email || ''}
            onChange={handleDialogChange}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Phone"
            name="phone"
            value={selectedFaculty?.phone || ''}
            onChange={handleDialogChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleDialogSave} variant="contained" color="primary">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Box
        component="footer"
        sx={{
          textAlign: 'center',
          py: 2,
          backgroundColor: 'gray',
          color: 'white',
          fontSize: '14px',
          width: '100%',
          mt: 'auto',
        }}
      >
        © {new Date().getFullYear()} ICTAK. All rights reserved.
      </Box>
    </AdminLayout>
  );
};

export default ViewFaculty;
