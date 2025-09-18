import React from 'react';
import Navbar from './Navbar';
import { Box } from '@mui/material';

const AdminLayout = ({ children }) => {
  return (
    <Box>
      <Navbar />
      <Box sx={{ mt: 2 }}>
        {children}
      </Box>
      {/* <Footer/> */}
    </Box>
  );
};

export default AdminLayout;
