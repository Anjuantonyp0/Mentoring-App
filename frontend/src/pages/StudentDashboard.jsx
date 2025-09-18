import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        // Fetch all courses for student
        const resp = await axios.get(
          'http://localhost:5000/api/students/courses-with-exams',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setCourses(resp.data.courses || []);
        // Fetch course submission/completion status (array of completed courseIds)
        const completedResp = await axios.get(
          'http://localhost:5000/api/submissions/completed-courses',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setCompletedCourses(completedResp.data.courses || []);
      } catch (err) {
        setError('Failed to fetch courses. Please login again.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/student/login');  // change '/login' if your login route is different
  };

  return (
      <div style={{ padding: '2rem', position: 'relative' }}>
      {/* Logout button placed top-right */}
      <button
        onClick={handleLogout}
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          backgroundColor: '#d32f2f',     // Red color
          color: 'white',
          border: 'none',
          borderRadius: 6,
          padding: '8px 16px',
          cursor: 'pointer',
          fontWeight: '600',
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
          transition: 'background-color 0.3s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#b71c1c'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#d32f2f'}
        aria-label="Logout"
      >
        Logout
      </button>


      <h2>Your Courses</h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : courses.length === 0 ? (
        <p>No courses allocated.</p>
      ) : (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {courses.map((course) => {
            const isCompleted = completedCourses.includes(course.id);
            return (
              <div key={course.id} style={{
                border: "1px solid #1976d2", borderRadius: 10, padding: 20, width: 280,
                background: "#23272c"
              }}>
                <h3>{course.name}</h3>
                <p>{course.description}</p>
                <p style={{ fontSize: 13 }}>Code: {course.course_code}</p>
                {isCompleted ? (
                  <button
                    disabled
                    style={{
                      background: "#bbb",
                      color: "#fff",
                      border: "none",
                      borderRadius: 5,
                      padding: "10px 20px",
                      fontWeight: 600
                    }}>
                    Completed
                  </button>
                ) : course.hasExam ? (
                  <button
                    style={{
                      background: "#1976d2",
                      color: "#fff",
                      border: "none",
                      borderRadius: 5,
                      padding: "10px 20px",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                    onClick={() => navigate(`/student/exam/${course.id}`)}
                  >
                    Start Exam
                  </button>
                ) : (
                  <button disabled style={{
                    background: "#bbb",
                    color: "#fff",
                    border: "none",
                    borderRadius: 5,
                    padding: "10px 20px"
                  }}>
                    No Exam Available
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
