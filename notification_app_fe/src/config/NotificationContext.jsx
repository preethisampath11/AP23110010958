import React, { createContext, useContext, useState, useEffect } from 'react';
import Log from '../services/logger';
import { getToken } from './auth';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [apiBearerToken, setApiBearerToken] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authTokenForLogging, setAuthTokenForLogging] = useState(null);

  useEffect(() => {
    const authenticateUser = async () => {
      try {
        const freshToken = await getToken(null);
        if (freshToken) {
          setApiBearerToken(freshToken);
          setAuthTokenForLogging(freshToken);
          await Log('frontend', 'info', 'auth', 'Context: Fresh token acquired and stored', freshToken);
        }
      } catch (authException) {
      } finally {
        setIsAuthenticating(false);
      }
    };

    authenticateUser();
  }, []);

  const contextValue = {
    apiBearerToken,
    isAuthenticating,
    authTokenForLogging
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};
