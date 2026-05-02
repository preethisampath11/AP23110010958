import React, { Component } from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import Log from '../services/logger';

class NotificationErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  async componentDidCatch(error, errorInfo) {
    await Log(
      'frontend', 
      'fatal', 
      'component', 
      `ErrorBoundary caught exception: ${error.toString()} | Stack: ${errorInfo.componentStack}`, 
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcmVldGhpc2FtcGF0aF9kb2RkaUBzcm1hcC5lZHUuaW4iLCJleHAiOjE3Nzc3MDExNTksImlhdCI6MTc3NzcwMDI1OSwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjY1NDIyOTFiLTM3MzMtNDdmNS1iMjQ5LWUyNzk0N2I1MjdhMiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImRvZGRpIHByZWV0aGkgc2FtcGF0aCIsInN1YiI6ImRkZjExMDViLTZhM2EtNDUxMy1hNWMwLTY0NmJhZjBkYzIwOSJ9LCJlbWFpbCI6InByZWV0aGlzYW1wYXRoX2RvZGRpQHNybWFwLmVkdS5pbiIsIm5hbWUiOiJkb2RkaSBwcmVldGhpIHNhbXBhdGgiLCJyb2xsTm8iOiJhcDIzMTEwMDEwOTU4IiwiYWNjZXNzQ29kZSI6IlFrYnB4SCIsImNsaWVudElEIjoiZGRmMTEwNWItNmEzYS00NTEzLWE1YzAtNjQ2YmFmMGRjMjA5IiwiY2xpZW50U2VjcmV0IjoiV1Z5SEFCVmFubmJoWnhiTiJ9.JwRTNwQ0qzjAtIYK6tGpYUuh6rjdHd0GFt4d9EnhhhE'
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm">
          <Box sx={{ 
            py: 10, 
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3
          }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#d32f2f' }}>
              Oops! Something went wrong.
            </Typography>
            <Typography variant="body1" color="textSecondary">
              The application encountered an unexpected error. This has been logged for review.
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => window.location.href = '/'}
              sx={{ borderRadius: 2, px: 4 }}
            >
              Return to Safety
            </Button>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default NotificationErrorBoundary;
