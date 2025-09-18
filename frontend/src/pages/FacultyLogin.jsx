import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ICTLogo from '../assets/ICT-Logo.png'; // Adjust the path if needed

const FacultyLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = 'http://localhost:5000/api/v1/users/login';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(API_URL, { email, password });
      if (res.data.token && res.data.user) {
        const { token, user } = res.data;
        if (user.role === 'faculty') {
          localStorage.setItem('token', token);
          localStorage.setItem('userRole', user.role);
          localStorage.setItem('userId', user.id);
          navigate('/faculty/dashboard');
        } else {
          setError('Access denied. Only faculty members can login here.');
        }
      } else {
        setError('Login failed. Invalid response from server.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Styles - match Student/Admin login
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
        <h2 style={formTitleStyle}>Faculty Login</h2>
        {error && (
          <div style={errorTextStyle}>{error}</div>
        )}
        <form onSubmit={handleLogin}>
          <label style={labelStyle} htmlFor="faculty-email">
            Email
          </label>
          <input
            style={inputStyle}
            type="email"
            id="faculty-email"
            value={email}
            autoComplete="username"
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="Enter your email"
          />

          <label style={labelStyle} htmlFor="faculty-password">
            Password
          </label>
          <input
            style={inputStyle}
            type="password"
            id="faculty-password"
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

export default FacultyLogin;
