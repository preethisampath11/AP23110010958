import React from 'react';
import { BottomNavigation, BottomNavigationAction, Paper, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Log from '../services/logger';

function MobileBottomNavigation({ authTokenForLogging }) {
  const navigate = useNavigate();
  const location = useLocation();

  const appRoutes = [
    { segment: '/', title: 'Updates', icon: DynamicFeedIcon },
    { segment: '/priority', title: 'Priority', icon: AutoAwesomeIcon }
  ];

  const currentSegmentIndex = appRoutes.findIndex(route => route.segment === location.pathname);

  const onSegmentSwitch = async (event, newValue) => {
    const route = appRoutes[newValue];
    await Log('frontend', 'info', 'component', `MobileBottomNavigation: Navigating to [${route.title}] view`, authTokenForLogging);
    navigate(route.segment);
  };

  return (
    <Box sx={{ display: { xs: 'block', sm: 'block', md: 'none' } }}>
      <Paper 
        sx={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          zIndex: 1100,
          borderRadius: '24px 24px 0 0',
          overflow: 'hidden',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
        }} 
        elevation={6}
      >
        <BottomNavigation 
          value={currentSegmentIndex} 
          onChange={onSegmentSwitch}
          showLabels
          sx={{ height: 72 }}
        >
          {appRoutes.map((route, idx) => (
            <BottomNavigationAction
              key={route.segment}
              label={route.title}
              icon={<route.icon />}
              value={idx}
              sx={{
                '&.Mui-selected': {
                  color: '#1a237e',
                  '& .MuiSvgIcon-root': {
                    transform: 'scale(1.2)',
                    transition: 'transform 0.2s ease'
                  }
                }
              }}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

export default MobileBottomNavigation;
