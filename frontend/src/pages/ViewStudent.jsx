import React, { useState } from 'react';
import AdminLayout from '../pages/AdminLayout';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

const sampleStudents = [
  { name: 'Sreya Thomas', email: 'sreya@example.com', phoneNumber: '9876543210', courseId: 'CSE101' },
  { name: 'Rahul Nair', email: 'rahul@example.com', phoneNumber: '9123456780', courseId: 'ECE102' },
  { name: 'Anjali Kumar', email: 'anjali@example.com', phoneNumber: '9988776655', courseId: 'MECH103' },
  { name: 'Vishnu Raj', email: 'vishnu@example.com', phoneNumber: '9090909090', courseId: 'CIVIL104' },
  { name: 'Vishnu Raj', email: 'vishnu@example.com', phoneNumber: '9090909090', courseId: 'CIVIL104' },
  { name: 'Vishnu Raj', email: 'vishnu@example.com', phoneNumber: '9090909090', courseId: 'CIVIL104' },
];

const ViewStudent = () => {
  const [students, setStudents] = useState(sampleStudents);
  const [nameFilter, setNameFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleUpdate = (student, index) => {
    setSelectedStudent({ ...student });
    setSelectedIndex(index);
    setOpenDialog(true);
  };

  const handleDelete = (student) => {
    console.log('Delete clicked for:', student.name);
  };

  const handleDialogChange = (e) => {
    const { name, value } = e.target;
    setSelectedStudent((prev) => ({ ...prev, [name]: value }));
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedStudent(null);
    setSelectedIndex(null);
  };

  const handleDialogSave = () => {
    const updated = [...students];
    updated[selectedIndex] = selectedStudent;
    setStudents(updated);
    handleDialogClose();
  };

  const filteredStudents = students.filter((student) => {
    const nameMatch = student.name.toLowerCase().includes(nameFilter.toLowerCase());
    const courseMatch = courseFilter === '' || student.courseId === courseFilter;
    return nameMatch && courseMatch;
  });

  const uniqueCourses = [...new Set(students.map((s) => s.courseId))];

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
          View Students
        </Typography>

        {/* Filter Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            mb: 3,
            px: { xs: 1, sm: 4, md: 8 },
          }}
        >
          <TextField
            label="Search by Name"
            variant="outlined"
            fullWidth
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
          />
          <TextField
            select
            label="Filter by Course ID"
            variant="outlined"
            fullWidth
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {uniqueCourses.map((course) => (
              <MenuItem key={course} value={course}>
                {course}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Grid container spacing={2} sx={{ ml: { xs: 0, sm: 2, md: 5 } }}>
          {filteredStudents.length === 0 ? (
            <Typography sx={{ ml: 2, mt: 1 }} color="text.secondary">
              No students found.
            </Typography>
          ) : (
            filteredStudents.map((student, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  elevation={3}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    minHeight: 250,
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" color="primary" gutterBottom>
                      {student.name}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Email:</strong> {student.email}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Phone:</strong> {student.phoneNumber}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Course ID:</strong> {student.courseId}
                    </Typography>
                  </CardContent>

                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      px: 2,
                      pb: 2,
                    }}
                  >
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleUpdate(student, index)}
                    >
                      Update
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(student)}
                    >
                      Delete
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Box>

      {/* Update Dialog */}
      <Dialog open={openDialog} onClose={handleDialogClose} fullWidth maxWidth="sm">
        <DialogTitle>Update Student</DialogTitle>
        <DialogContent dividers>
          <TextField
            margin="normal"
            fullWidth
            label="Name"
            name="name"
            value={selectedStudent?.name || ''}
            onChange={handleDialogChange}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Email"
            name="email"
            value={selectedStudent?.email || ''}
            onChange={handleDialogChange}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Phone Number"
            name="phoneNumber"
            value={selectedStudent?.phoneNumber || ''}
            onChange={handleDialogChange}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Course ID"
            name="courseId"
            value={selectedStudent?.courseId || ''}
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

export default ViewStudent;
