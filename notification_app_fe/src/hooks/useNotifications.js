import { useState, useCallback } from 'react';
import Log from '../services/logger';
import { fetchNotifications } from '../api/notificationsApi';

function useNotifications(authToken, initialQueryConfig = {}) {
  const [notificationList, setNotificationList] = useState([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [paginationState, setPaginationState] = useState({
    currentPage: initialQueryConfig.page || 1,
    resultsPerPage: initialQueryConfig.limit || 10,
    selectedType: initialQueryConfig.notification_type || null
  });
  const [viewedNotificationIds, setViewedNotificationIds] = useState(new Set());
  const [apiErrorState, setApiErrorState] = useState(null);

  const loadNotifications = useCallback(async (loggingToken) => {
    if (!authToken) {
      await Log('frontend', 'warn', 'hook', 'useNotifications: Cannot load - auth token not available', loggingToken);
      setApiErrorState('Authentication token unavailable');
      return;
    }

    setIsLoadingNotifications(true);
    setApiErrorState(null);

    await Log(
      'frontend',
      'debug',
      'hook',
      `useNotifications: Loading with page=${paginationState.currentPage}, limit=${paginationState.resultsPerPage}`,
      loggingToken
    );

    const queryConfig = {
      page: paginationState.currentPage,
      limit: paginationState.resultsPerPage
    };

    if (paginationState.selectedType) {
      queryConfig.notification_type = paginationState.selectedType;
    }

    const fetchedNotifications = await fetchNotifications(authToken, queryConfig, loggingToken);

    if (fetchedNotifications === null) {
      await Log('frontend', 'error', 'hook', 'useNotifications: API request failed', loggingToken);
      setApiErrorState('Failed to load notifications');
      setNotificationList([]);
    } else {
      await Log(
        'frontend',
        'info',
        'hook',
        `useNotifications: Successfully loaded ${fetchedNotifications.length} notifications`,
        loggingToken
      );
      setNotificationList(fetchedNotifications);
    }

    setIsLoadingNotifications(false);
  }, [authToken, paginationState]);

  const markNotificationAsViewed = useCallback(async (notificationId, loggingToken) => {
    if (!notificationId) {
      await Log('frontend', 'warn', 'hook', 'useNotifications: Cannot mark viewed - notification ID missing', loggingToken);
      return;
    }

    const isNewlyViewed = !viewedNotificationIds.has(notificationId);

    if (isNewlyViewed) {
      setViewedNotificationIds(prevSet => {
        const updatedSet = new Set(prevSet);
        updatedSet.add(notificationId);
        return updatedSet;
      });

      await Log(
        'frontend',
        'debug',
        'hook',
        `useNotifications: Marked notification ${notificationId} as viewed`,
        loggingToken
      );
    }
  }, [viewedNotificationIds]);

  const navigateToPage = useCallback(async (pageNumber, loggingToken) => {
    if (typeof pageNumber !== 'number' || pageNumber < 1) {
      await Log('frontend', 'warn', 'hook', `useNotifications: Invalid page number ${pageNumber}`, loggingToken);
      return;
    }

    await Log('frontend', 'debug', 'hook', `useNotifications: Navigating to page ${pageNumber}`, loggingToken);

    setPaginationState(prevState => ({
      ...prevState,
      currentPage: pageNumber
    }));
  }, []);

  const updateResultsLimit = useCallback(async (newLimit, loggingToken) => {
    if (typeof newLimit !== 'number' || newLimit < 1) {
      await Log('frontend', 'warn', 'hook', `useNotifications: Invalid results limit ${newLimit}`, loggingToken);
      return;
    }

    await Log('frontend', 'debug', 'hook', `useNotifications: Updated results limit to ${newLimit}`, loggingToken);

    setPaginationState(prevState => ({
      ...prevState,
      resultsPerPage: newLimit,
      currentPage: 1
    }));
  }, []);

  const filterByNotificationType = useCallback(async (typeFilter, loggingToken) => {
    const validTypes = [null, 'Event', 'Result', 'Placement'];

    if (!validTypes.includes(typeFilter)) {
      await Log('frontend', 'warn', 'hook', `useNotifications: Invalid notification type filter ${typeFilter}`, loggingToken);
      return;
    }

    const filterLabel = typeFilter || 'all types';
    await Log('frontend', 'debug', 'hook', `useNotifications: Filtering notifications by ${filterLabel}`, loggingToken);

    setPaginationState(prevState => ({
      ...prevState,
      selectedType: typeFilter,
      currentPage: 1
    }));
  }, []);

  const getUnviewedCount = useCallback(() => {
    return notificationList.filter(notif => !viewedNotificationIds.has(notif.ID)).length;
  }, [notificationList, viewedNotificationIds]);

  return {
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
  };
}

export { useNotifications };
