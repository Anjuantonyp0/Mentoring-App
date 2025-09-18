// src/components/Footer.jsx
import React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import ICTLogo from '../assets/ICT-Logo.png'; // client logo

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        width: '100%',
        backgroundColor: '#3a3a3a',
        color: '#ddd',
        mt: 'auto',
        pt: 6,
        pb: 3,
      }}
    >
      <Grid container spacing={4} sx={{ maxWidth: 1200, mx: 'auto', px: 2 }}>
        {/* HEAD OFFICE */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontStyle: 'italic', mb: 1 }}>
            HEAD OFFICE
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            ICT Academy of Kerala G, Thejaswini Building Technopark campus
            Karyavattom – 695581
          </Typography>
        </Grid>

        {/* CENTRAL REGION */}
        <Grid item xs={12} sm={6} md={2.5}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontStyle: 'italic', mb: 1 }}>
            CENTRAL REGION
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            Ground Floor, Rajamally Building, Infopark, Koratty, Thrissur, Kerala, India.
            <br />Phone: +91-481-2731050
          </Typography>
        </Grid>

        {/* NORTH REGION */}
        <Grid item xs={12} sm={6} md={2.5}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontStyle: 'italic', mb: 1 }}>
            NORTH REGION
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            2nd Floor, UI Cyberpark Building, Nellikkode PO, Kozhikode.
            <br />Phone: +91-495-2431432
          </Typography>
        </Grid>

        {/* Support */}
        <Grid item xs={12} sm={6} md={2}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontStyle: 'italic', mb: 1 }}>
            Support
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            For more details contact us<br />
            info@ictkerala.org<br />
            0471-2700811/12/13
          </Typography>
        </Grid>

        {/* About Us */}
        <Grid item xs={12} sm={12} md={2}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, fontStyle: 'italic', mb: 1 }}>
            About Us
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            ICT Academy of Kerala is a Social Enterprise created in a Public Private Partnership
            model (PPP) to impart ICT skills to the youth of Kerala and improve employability.
            Supported by Govt. of India & Govt. of Kerala and the IT industry.
          </Typography>
        </Grid>
      </Grid>

      {/* Divider & bottom bar */}
      <Box sx={{ borderTop: '1px solid #555', mt: 4, pt: 3, textAlign: 'center' }}>
        <Box sx={{ mb: 2 }}>
          <img src={ICTLogo} alt="ICT Academy Kerala" style={{ maxWidth: 90, height: 'auto' }} />
        </Box>
        <Typography variant="body2" sx={{ color: '#aaa' }}>
          © {new Date().getFullYear()} ICT Academy of Kerala. All Rights Reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer;
