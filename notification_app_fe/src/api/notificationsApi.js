import Log from '../services/logger';

const API_BASE = '/evaluation-service';
const NOTIFICATIONS_ENDPOINT = `${API_BASE}/notifications`;

function buildNotificationsQuery(queryOptions = {}) {
  const { limit = 10, page = 1, notification_type } = queryOptions;
  const params = new URLSearchParams();

  if (limit && limit > 0) {
    params.append('limit', limit);
  }

  if (page && page > 0) {
    params.append('page', page);
  }

  if (notification_type && ['Event', 'Result', 'Placement'].includes(notification_type)) {
    params.append('notification_type', notification_type);
  }

  return params.toString();
}

async function fetchNotifications(bearerToken, queryOptions = {}, loggingAuthToken) {
  if (!bearerToken || typeof bearerToken !== 'string') {
    await Log('frontend', 'error', 'api', 'Notifications API: bearer token is missing or invalid', loggingAuthToken);
    return null;
  }

  const queryString = buildNotificationsQuery(queryOptions);
  const apiEndpoint = queryString ? `${NOTIFICATIONS_ENDPOINT}?${queryString}` : NOTIFICATIONS_ENDPOINT;

  const { limit = 10, page = 1, notification_type } = queryOptions;

  await Log(
    'frontend',
    'debug',
    'api',
    `Initiating notifications API request - limit: ${limit}, page: ${page}${notification_type ? `, type: ${notification_type}` : ''}`,
    loggingAuthToken
  );

  try {
    const apiResponse = await fetch(apiEndpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!apiResponse.ok) {
      const errorResponseText = await apiResponse.text();
      await Log(
        'frontend',
        'error',
        'api',
        `Notifications API returned status ${apiResponse.status}: ${errorResponseText}`,
        loggingAuthToken
      );
      return null;
    }

    const responseData = await apiResponse.json();
    const notificationList = responseData?.notifications;

    if (!Array.isArray(notificationList)) {
      await Log(
        'frontend',
        'warn',
        'api',
        'Notifications API response missing or invalid notifications array',
        loggingAuthToken
      );
      return [];
    }

    await Log(
      'frontend',
      'info',
      'api',
      `Successfully retrieved ${notificationList.length} notifications from API (limit: ${limit}, page: ${page})`,
      loggingAuthToken
    );

    return notificationList;
  } catch (networkError) {
    await Log(
      'frontend',
      'error',
      'api',
      `Network error during notifications API request: ${networkError.message}`,
      loggingAuthToken
    );
    return null;
  }
}

export { fetchNotifications };
