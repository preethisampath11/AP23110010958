import Log from './logger';
import { getToken } from './auth';

const NOTIFICATIONS_ENDPOINT = '/evaluation-service/notifications';

const NOTIFICATION_TYPE_PRIORITIES = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

const TOP_NOTIFICATIONS_LIMIT = 10;

function resolveTypeWeight(notificationType) {
  return NOTIFICATION_TYPE_PRIORITIES[notificationType] || 0;
}

function extractUnixTimestamp(timestampString) {
  if (!timestampString || typeof timestampString !== 'string') {
    return 0;
  }
  
  const parsedDate = new Date(timestampString);
  const unixSeconds = Math.floor(parsedDate.getTime() / 1000);
  
  return isNaN(unixSeconds) ? 0 : unixSeconds;
}

function computePriorityScore(notificationRecord) {
  const typeWeight = resolveTypeWeight(notificationRecord?.Type);
  const unixTimestamp = extractUnixTimestamp(notificationRecord?.Timestamp);
  
  return typeWeight * 1000000 + unixTimestamp;
}

function rankNotificationsByPriority(notificationList) {
  if (!Array.isArray(notificationList)) {
    return [];
  }

  const scoredNotifications = notificationList.map(notifCard => ({
    ...notifCard,
    priorityScore: computePriorityScore(notifCard)
  }));

  scoredNotifications.sort((notifA, notifB) => {
    return notifB.priorityScore - notifA.priorityScore;
  });

  return scoredNotifications;
}

function extractTopRankedNotifications(rankedNotifications) {
  return rankedNotifications.slice(0, TOP_NOTIFICATIONS_LIMIT);
}

async function fetchNotificationsFromService(bearerToken, loggingAuthToken) {
  if (!bearerToken) {
    await Log('frontend', 'error', 'api', 'Cannot fetch notifications: bearer token is missing', loggingAuthToken);
    return null;
  }

  await Log('frontend', 'debug', 'api', 'Initiating notifications fetch from evaluation service', loggingAuthToken);

  try {
    const notificationsResponse = await fetch(NOTIFICATIONS_ENDPOINT, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!notificationsResponse.ok) {
      const errorResponseText = await notificationsResponse.text();
      await Log('frontend', 'error', 'api', `Notifications service returned status ${notificationsResponse.status}: ${errorResponseText}`, loggingAuthToken);
      return null;
    }

    const notificationsResponseData = await notificationsResponse.json();
    const notificationList = notificationsResponseData?.notifications;

    if (!Array.isArray(notificationList)) {
      await Log('frontend', 'warn', 'api', 'Notifications service response missing or invalid notifications array', loggingAuthToken);
      return [];
    }

    await Log('frontend', 'info', 'api', `Successfully retrieved ${notificationList.length} notifications from service`, loggingAuthToken);
    return notificationList;
  } catch (networkError) {
    await Log('frontend', 'error', 'api', `Network error during notifications fetch: ${networkError.message}`, loggingAuthToken);
    return null;
  }
}

async function getTopNotifications(loggingAuthToken) {
  await Log('frontend', 'debug', 'middleware', 'Starting priority inbox composition workflow', loggingAuthToken);

  const accessToken = await getToken(loggingAuthToken);

  if (!accessToken) {
    await Log('frontend', 'error', 'middleware', 'Priority inbox workflow aborted: failed to obtain access token', loggingAuthToken);
    return [];
  }

  const notificationList = await fetchNotificationsFromService(accessToken, loggingAuthToken);

  if (!notificationList) {
    await Log('frontend', 'error', 'middleware', 'Priority inbox workflow aborted: failed to fetch notifications', loggingAuthToken);
    return [];
  }

  const rankedNotifications = rankNotificationsByPriority(notificationList);

  await Log('frontend', 'debug', 'middleware', `Ranked ${rankedNotifications.length} notifications by priority score`, loggingAuthToken);

  const topNotifications = extractTopRankedNotifications(rankedNotifications);

  await Log('frontend', 'info', 'middleware', `Priority inbox composition complete: selected ${topNotifications.length} top notifications`, loggingAuthToken);

  return topNotifications;
}

export { getTopNotifications };
