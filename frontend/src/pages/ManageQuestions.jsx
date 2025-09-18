import React, { useEffect, useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Grid,
  Paper,
  Card,
  CardContent,
  IconButton,
  Modal,
  TextField,
  CircularProgress,
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const MODAL_STYLE = {
  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
  width: 500, bgcolor: 'background.paper', boxShadow: 24, p: 4, borderRadius: 2,
};

export default function ManageExam() {
  const { courseId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title:'', description:'', sample_input:'', sample_output:'' });
  const [error, setError] = useState(null);

  // Navbar state/logic
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  // Navbar handlers (same as in FacultyDashboard)
  const handleMenuClick = (event) => setMenuAnchorEl(event.currentTarget);
  const handleMenuClose = () => setMenuAnchorEl(null);
  const handleMenuItemClick = (option) => {
    handleMenuClose();
    if (option === 'Dashboard') {
      navigate('/faculty/dashboard');
    } else if (option === 'ViewSubmissions') {
      navigate('/faculty/dashboard', { state: { open: 'ViewSubmissions' } });
    } else if (option === 'ManageExam') {
      navigate('/faculty/view-courses');
    } else if (option === 'Reports') {
      navigate('/faculty/dashboard', { state: { open: 'Reports' } });
    }
  };
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/faculty/login');
  };

  // Fetch questions
  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/questions/course1/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuestions(res.data);
    } catch (e) {
      setError("Error loading questions.");
    }
    setLoading(false);
  };
  useEffect(() => { fetchQuestions(); }, [courseId]);

  const openAdd = () => {
    setEditId(null);
    setForm({ title:'', description:'', sample_input:'', sample_output:'' });
    setModalOpen(true);
  };

  const openEdit = (q) => {
    setEditId(q.id);
    setForm({
      title: q.title,
      description: q.description,
      sample_input: q.sample_input,
      sample_output: q.sample_output,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this question?')) {
      try {
        await axios.delete(
          `http://localhost:5000/api/questions/delete/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchQuestions();
      } catch (e) {
        setError("Error deleting question.");
      }
    }
  };

  const handleSave = async () => {
    if (!form.title || !form.description) {
      alert("Title and description are required."); return;
    }
    try {
      if (editId) {
        await axios.put(
          `http://localhost:5000/api/questions/update/${editId}`,
          { ...form },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `http://localhost:5000/api/questions/add`,
          { ...form, course_id: courseId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      setModalOpen(false);
      setError(null);
      fetchQuestions();
    } catch (e) {
      setError("Error saving question. " + (e.response?.data?.message || ""));
    }
  };

  return (
    <Box
      sx={{ minHeight: '100vh', width: '100vw', background: '#23272c', color: '#fff', p: 0, m: 0 }}
    >
      {/* Faculty Navbar */}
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
            <MenuItem onClick={() => handleMenuItemClick('Dashboard')}>Dashboard</MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('ManageExam')}>Manage Exam</MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('ViewSubmissions')}>View Submissions</MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('Reports')}>Reports</MenuItem>
          </Menu>
          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>

      {/* Main content */}
      <Box sx={{ px: 5, py: 4, width: '100%', boxSizing: 'border-box' }}>
        <Typography variant="h5" sx={{ mb: 3, color: "#1976d2", fontWeight: 600 }}>
          Manage Questions for Course {courseId}
        </Typography>
        <Button onClick={openAdd} variant="contained" sx={{ mb: 2 }}>Add Question</Button>
        {loading ? <CircularProgress /> :
          error ? <Typography color="error">{error}</Typography> :
            questions.length === 0 ?
              <Typography>No questions for this course yet.</Typography> :
              questions.map((q) => (
                <Paper key={q.id} sx={{ p: 2, mb: 2 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={9}>
                      <Typography variant="h6">{q.title}</Typography>
                      <Typography variant="body2">{q.description}</Typography>
                      {q.sample_input &&
                        <Typography variant="body2" sx={{ mt: 1 }}><b>Sample Input:</b> <pre>{q.sample_input}</pre></Typography>
                      }
                      {q.sample_output &&
                        <Typography variant="body2"><b>Sample Output:</b> <pre>{q.sample_output}</pre></Typography>
                      }
                    </Grid>
                    <Grid item xs={3} sx={{ textAlign: 'right' }}>
                      <IconButton onClick={() => openEdit(q)}><EditIcon /></IconButton>
                      <IconButton onClick={() => handleDelete(q.id)} color="error"><DeleteIcon /></IconButton>
                    </Grid>
                  </Grid>
                </Paper>
              ))
        }
        {/* Modal */}
        <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
          <Box sx={MODAL_STYLE}>
            <Typography variant="h6" gutterBottom>{editId ? 'Edit' : 'Add'} Question</Typography>
            <TextField label="Title" fullWidth margin="normal"
              value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Description" fullWidth margin="normal" multiline rows={3}
              value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <TextField label="Sample Input" fullWidth margin="normal"
              value={form.sample_input || ''} onChange={e => setForm(f => ({ ...f, sample_input: e.target.value }))} />
            <TextField label="Sample Output" fullWidth margin="normal"
              value={form.sample_output || ''} onChange={e => setForm(f => ({ ...f, sample_output: e.target.value }))} />
            <Box textAlign="right" mt={2}>
              <Button onClick={() => setModalOpen(false)} sx={{ mr: 2 }}>Cancel</Button>
              <Button onClick={handleSave} variant="contained">{editId ? 'Update' : 'Add'}</Button>
            </Box>
          </Box>
        </Modal>
      </Box>
    </Box>
  );
}
