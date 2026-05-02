import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import Log from './services/logger';
import { useNotifications } from './hooks/useNotifications';
import NotificationListPage from './pages/NotificationListPage';
import PriorityInboxPage from './pages/PriorityInboxPage';
import MobileBottomNavigation from './components/MobileBottomNavigation';
import { NotificationProvider, useNotificationContext } from './config/NotificationContext';
import NotificationErrorBoundary from './components/NotificationErrorBoundary';

const NotificationAppContent = () => {
  const { apiBearerToken, isAuthenticating, authTokenForLogging } = useNotificationContext();

  const {
    notificationList,
    isLoadingNotifications,
    paginationState,
    viewedNotificationIds,
    apiErrorState,
    loadNotifications,
    markNotificationAsViewed,
    navigateToPage,
    updateResultsLimit,
    filterByNotificationType,
    getUnviewedCount
  } = useNotifications(apiBearerToken);

  useEffect(() => {
    if (apiBearerToken) {
      Log('frontend', 'debug', 'component', 'App: Token available, loading initial notifications', authTokenForLogging);
      loadNotifications(authTokenForLogging);
    }
  }, [apiBearerToken, loadNotifications, authTokenForLogging]);

  const handleNotificationClick = async (notificationId) => {
    await Log('frontend', 'debug', 'component', `App: Notification ${notificationId} engaged`, authTokenForLogging);
    await markNotificationAsViewed(notificationId, authTokenForLogging);
  };

  const handleFilterChange = async (filterType) => {
    await Log('frontend', 'debug', 'component', `App: Type filter adjusted to ${filterType || 'all'}`, authTokenForLogging);
    await filterByNotificationType(filterType, authTokenForLogging);
    await loadNotifications(authTokenForLogging);
  };

  const handlePageChange = async (pageNumber) => {
    await Log('frontend', 'debug', 'component', `App: Navigating to page ${pageNumber}`, authTokenForLogging);
    await navigateToPage(pageNumber, authTokenForLogging);
    await loadNotifications(authTokenForLogging);
  };

  const handleLimitChange = async (newLimit) => {
    await Log('frontend', 'debug', 'component', `App: Result limit changed to ${newLimit}`, authTokenForLogging);
    await updateResultsLimit(newLimit, authTokenForLogging);
    await loadNotifications(authTokenForLogging);
  };

  const appContextData = {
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
  };

  if (isAuthenticating) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
        color: '#fff'
      }}>
        <CircularProgress color="inherit" size={64} thickness={4} />
        <Typography variant="h5" sx={{ mt: 4, fontWeight: 300, letterSpacing: '4px' }}>
          NOTIFY
        </Typography>
        <Typography variant="caption" sx={{ mt: 1, opacity: 0.6, letterSpacing: '1px' }}>
          ESTABLISHING SECURE SESSION
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <Routes>
        <Route path="/" element={<NotificationListPage {...appContextData} />} />
        <Route path="/priority" element={<PriorityInboxPage {...appContextData} />} />
      </Routes>
      <MobileBottomNavigation authTokenForLogging={authTokenForLogging} />
    </Box>
  );
};

function App() {
  return (
    <NotificationErrorBoundary>
      <NotificationProvider>
        <Router>
          <NotificationAppContent />
        </Router>
      </NotificationProvider>
    </NotificationErrorBoundary>
  );
}

export default App;
