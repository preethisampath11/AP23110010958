import React, { useEffect } from 'react';
import { AppBar, Toolbar, Typography, Container, Box, CircularProgress, Alert, Badge, IconButton } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useNavigate } from 'react-router-dom';
import Log from '../services/logger';
import FilterTabsBar from '../components/FilterTabsBar';
import NotificationCard from '../components/NotificationCard';
import PaginationControls from '../components/PaginationControls';

function NotificationListPage({
  notificationList,
  isLoadingNotifications,
  paginationState,
  viewedNotificationIds,
  apiErrorState,
  handleNotificationClick,
  handleFilterChange,
  handlePageChange,
  handleLimitChange,
  getUnviewedCount,
  authTokenForLogging
}) {
  const navigate = useNavigate();
  
  useEffect(() => {
    Log('frontend', 'debug', 'page', 'NotificationListPage: View active notifications', authTokenForLogging);
  }, [authTokenForLogging]);

  const activeUnreadCount = getUnviewedCount();

  const handleBellClick = async () => {
    await Log('frontend', 'debug', 'component', 'NotificationListPage: Navigating to priority inbox', authTokenForLogging);
    navigate('/priority');
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f4f8 0%, #e8eef5 100%)'
    }}>
      <AppBar position="sticky" elevation={2} sx={{ 
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)', 
        color: '#1a1a1a', 
        borderBottom: '1px solid #e0e7ff',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.08)'
      }}>
        <Toolbar sx={{ py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Box sx={{ 
              width: 40, 
              height: 40, 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
            }}>
              <NotificationsIcon sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
          </Box>
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 800, letterSpacing: '-0.5px', color: '#0d47a1' }}>
            Notify
          </Typography>
          <IconButton 
            onClick={handleBellClick}
            sx={{ 
              position: 'relative',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.1)',
                backgroundColor: 'rgba(25, 118, 210, 0.08)'
              }
            }}
          >
            <Badge 
              badgeContent={activeUnreadCount} 
              color="error" 
              overlap="circular"
              sx={{
                '& .MuiBadge-badge': {
                  backgroundColor: '#d32f2f',
                  boxShadow: '0 0 8px rgba(211, 47, 47, 0.6)',
                  animation: activeUnreadCount > 0 ? 'pulse 2s infinite' : 'none'
                }
              }}
            >
              <NotificationsIcon sx={{ color: '#1976d2', fontSize: 24 }} />
            </Badge>
          </IconButton>
          <style>{`
            @keyframes pulse {
              0% { box-shadow: 0 0 8px rgba(211, 47, 47, 0.6); }
              50% { box-shadow: 0 0 12px rgba(211, 47, 47, 0.8); }
              100% { box-shadow: 0 0 8px rgba(211, 47, 47, 0.6); }
            }
          `}</style>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ flex: 1, py: 4, pb: { xs: 12, sm: 12, md: 4 } }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, color: '#0d47a1', letterSpacing: '-1px' }}>
            Notifications
          </Typography>
          <Typography variant="body2" sx={{ color: '#666', fontSize: '1rem', fontWeight: 500 }}>
            Stay updated with the latest campus activities and opportunities.
          </Typography>
        </Box>

        <FilterTabsBar
          selectedFilter={paginationState.selectedType}
          onFilterChange={handleFilterChange}
          authToken={authTokenForLogging}
        />

        {apiErrorState && (
          <Alert severity="error" variant="filled" sx={{ mb: 3, borderRadius: 2 }}>
            {apiErrorState}
          </Alert>
        )}

        {isLoadingNotifications ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
            <CircularProgress thickness={4} size={50} />
          </Box>
        ) : (
          <>
            {notificationList.length === 0 ? (
              <Box sx={{ 
                textAlign: 'center', 
                py: 10, 
                backgroundColor: 'rgba(255,255,255,0.5)', 
                borderRadius: 4,
                border: '2px dashed #dee2e6'
              }}>
                <Typography variant="h6" color="textSecondary">
                  No active notifications match your filters.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ animation: 'fadeIn 0.5s ease-in-out' }}>
                {notificationList.map(campusEvent => (
                  <NotificationCard
                    key={campusEvent.ID}
                    notification={campusEvent}
                    isViewed={viewedNotificationIds.has(campusEvent.ID)}
                    onNotificationClick={handleNotificationClick}
                    authToken={authTokenForLogging}
                  />
                ))}

                <PaginationControls
                  currentPage={paginationState.currentPage}
                  resultsPerPage={paginationState.resultsPerPage}
                  totalResults={notificationList.length}
                  onPageChange={handlePageChange}
                  onLimitChange={handleLimitChange}
                  authToken={authTokenForLogging}
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}

export default NotificationListPage;
