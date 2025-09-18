import React, { useEffect, useState } from 'react';
import {
  Typography,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Button,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const FacultyEvaluate = () => {
  const { courseId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/submissions/course/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSubmissions(res.data.submissions);
      } catch (err) {
        setError('Failed to fetch submissions.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [courseId]);

  return (
    <div style={{ padding: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Submissions for Course ID: {courseId}
      </Typography>
      <Button variant="outlined" onClick={() => navigate('/faculty/dashboard')}>
        Back to Dashboard
      </Button>

      {loading ? (
        <CircularProgress sx={{ mt: 3 }} />
      ) : error ? (
        <Typography color="error" sx={{ mt: 3 }}>
          {error}
        </Typography>
      ) : submissions.length === 0 ? (
        <Typography sx={{ mt: 3 }}>No submissions found for this course.</Typography>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 3 }}>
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
              {submissions.map((submission) => (
                <TableRow key={submission.id}>
                  <TableCell>{submission.student_id}</TableCell>
                  <TableCell>{submission.student_name}</TableCell>
                  <TableCell>{submission.question_id}</TableCell>
                  <TableCell>
                    <pre style={{ maxHeight: 100, overflow: 'auto' }}>{submission.code}</pre>
                  </TableCell>
                  <TableCell>{submission.language_id}</TableCell>
                  <TableCell>{submission.status}</TableCell>
                  <TableCell>
                    <pre style={{ maxHeight: 100, overflow: 'auto' }}>{submission.output}</pre>
                  </TableCell>
                  <TableCell>{submission.execution_time || '-'}</TableCell>
                  <TableCell>{submission.score}</TableCell>
                  <TableCell>{new Date(submission.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  );
};

export default FacultyEvaluate;
