/**
 * Login page with Google OAuth
 */

import React from 'react';
import { Container, Box, Typography, Button, Paper } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';

const Login: React.FC = () => {
  const handleGoogleLogin = () => {
    // Redirect to Django's Google OAuth URL (note: not under /api/)
    const backendUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8000';
    window.location.href = `${backendUrl}/accounts/google/login/`;
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            width: '100%',
            textAlign: 'center',
          }}
        >
          <Typography variant="h3" component="h1" gutterBottom>
            🎵 Jukebox
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Collaborative Music Queue
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Queue songs with tokens, veto tracks you don't like, and enjoy music together!
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            fullWidth
            sx={{ py: 1.5 }}
          >
            Sign in with Google
          </Button>

          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            Sign in to get started with your token balance
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;

