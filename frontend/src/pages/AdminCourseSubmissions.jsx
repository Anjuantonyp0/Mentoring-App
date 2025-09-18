// src/pages/AdminCourseSubmissions.jsx
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import AdminLayout from './AdminLayout'; // uses Navbar + fixed footer

const AdminCourseSubmissions = () => {
  const { courseId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseName, setCourseName] = useState('');


  useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');

      // ✅ fetch course info (always available, even if no submissions)
      const courseRes = await axios.get(
        `http://localhost:5000/api/courses/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCourseName(courseRes.data?.course?.name || '');

      // ✅ fetch submissions
      const subRes = await axios.get(
        `http://localhost:5000/api/submissions/admin/course/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubmissions(subRes.data?.submissions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch submissions.');
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, [courseId]);


  return (
    <AdminLayout>
      {/* Page background: white (full viewport width/height under the fixed navbar/footer) */}
      <Box
        sx={{
          minHeight: '100vh',
          width: '100vw',
          backgroundColor: '#ffffff',
          px: { xs: 2, md: 5 },
          py: 4,
          boxSizing: 'border-box',
        }}
      >
        <Typography variant="h5" sx={{ mb: 2, color: '#1565c0', fontWeight: 600 }}>
  Course Submissions – {courseName || 'Unknown Course'} (ID: {courseId})
</Typography>



        {/* Submissions panel: gray background for clarity */}
        <Paper
          elevation={0}
          sx={{
            backgroundColor: '#f3f4f7',
            borderRadius: 2,
            p: 2,
          }}
        >
          {loading ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Typography color="error" sx={{ p: 2 }}>
              {error}
            </Typography>
          ) : submissions.length === 0 ? (
            <Typography sx={{ p: 2 }}>No submissions found for this course.</Typography>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ background: 'transparent' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student ID</TableCell>
                    <TableCell>Student Name</TableCell>
                    <TableCell>Question ID</TableCell>
                    <TableCell>Code</TableCell>
                    <TableCell>Language ID</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Output</TableCell>
                    <TableCell>Execution Time (s)</TableCell>
                    <TableCell>Score</TableCell>
                    <TableCell>Submitted At</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>{s.student_id}</TableCell>
                      <TableCell>{s.student_name || s.Student?.name || '-'}</TableCell>
                      <TableCell>{s.question_id}</TableCell>
                      <TableCell>
                        <pre style={{ maxHeight: 120, overflow: 'auto', margin: 0 }}>{s.code}</pre>
                      </TableCell>
                      <TableCell>{s.language_id}</TableCell>
                      <TableCell>{s.status}</TableCell>
                      <TableCell>
                        <pre style={{ maxHeight: 120, overflow: 'auto', margin: 0 }}>{s.output}</pre>
                      </TableCell>
                      <TableCell>{s.execution_time || '-'}</TableCell>
                      <TableCell>{s.score}</TableCell>
                      <TableCell>
                        {s.createdAt ? new Date(s.createdAt).toLocaleString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Box>
    </AdminLayout>
  );
};

export default AdminCourseSubmissions;
