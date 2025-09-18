import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ICTLogo from '../assets/ICT-Logo.png'; // Use your logo if desired

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const API_URL = 'http://localhost:5000/api/students/login';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(API_URL, { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', 'student');
      navigate('/student/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // ——— STYLES MATCHING ADMINLOGIN ———
  const pageStyle = {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    backgroundColor: '#f3f4f6',
    margin: 0,
    padding: '1rem',
    boxSizing: 'border-box',
  };
  const containerStyle = {
    backgroundColor: '#fff',
    padding: '3rem',
    borderRadius: '0.75rem',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '24rem',
  };
  const imageStyle = {
    maxWidth: '250px',
    margin: '0 auto 1.5rem',
    display: 'block',
  };
  const formTitleStyle = {
    fontSize: '1.5rem',
    fontWeight: 600,
    marginBottom: '1.5rem',
    textAlign: 'center',
    color: '#111827',
  };
  const labelStyle = {
    display: 'block',
    color: '#374151',
    marginBottom: '0.25rem',
  };
  const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    outline: 'none',
    fontSize: '1rem',
    marginTop: '0.25rem',
    marginBottom: '1rem',
  };
  const buttonStyle = {
    width: '50%',
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'background-color 0.2s',
  };
  const errorTextStyle = {
    color: 'red',
    marginBottom: '1rem',
    textAlign: 'center'
  };

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <img src={ICTLogo} alt="ICT Logo" style={imageStyle} />
        <h2 style={formTitleStyle}>Student Login</h2>
        {error && (
          <div style={errorTextStyle}>{error}</div>
        )}
        <form onSubmit={handleLogin}>
          <label style={labelStyle} htmlFor="student-email">
            Email
          </label>
          <input
            style={inputStyle}
            type="email"
            id="student-email"
            value={email}
            autoComplete="username"
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="Enter your email"
          />

          <label style={labelStyle} htmlFor="student-password">
            Password
          </label>
          <input
            style={inputStyle}
            type="password"
            id="student-password"
            value={password}
            autoComplete="current-password"
            onChange={e => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
          />

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentLogin;
