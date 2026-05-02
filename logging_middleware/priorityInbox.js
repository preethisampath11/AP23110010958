import Log from './logger.js';
import { getToken } from './auth.js';

const NOTIFICATIONS_ENDPOINT = 'http://20.207.122.201/evaluation-service/notifications';

const NOTIFICATION_TYPE_PRIORITIES = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

const TOP_NOTIFICATIONS_LIMIT = 10;

/**
 * Determines priority weight for a notification type
 * @param {string} notificationType - The type of notification (Placement, Result, Event)
 * @returns {number} Priority weight (3, 2, or 1; defaults to 0 for unknown types)
 */
function resolveTypeWeight(notificationType) {
  return NOTIFICATION_TYPE_PRIORITIES[notificationType] || 0;
}

/**
 * Converts ISO timestamp string to Unix timestamp (seconds)
 * @param {string} timestampString - ISO 8601 formatted timestamp
 * @returns {number} Unix timestamp in seconds, or 0 if invalid
 */
function extractUnixTimestamp(timestampString) {
  if (!timestampString || typeof timestampString !== 'string') {
    return 0;
  }
  
  const parsedDate = new Date(timestampString);
  const unixSeconds = Math.floor(parsedDate.getTime() / 1000);
  
  return isNaN(unixSeconds) ? 0 : unixSeconds;
}

/**
 * Computes priority ranking score for a notification
 * Formula: score = typePriority * 1000000 + unixTimestamp
 * This ensures type-based grouping with recency as secondary sort within type
 * @param {object} notificationRecord - Notification object with Type and Timestamp
 * @returns {number} Computed priority score
 */
function computePriorityScore(notificationRecord) {
  const typeWeight = resolveTypeWeight(notificationRecord?.Type);
  const unixTimestamp = extractUnixTimestamp(notificationRecord?.Timestamp);
  
  return typeWeight * 1000000 + unixTimestamp;
}

/**
 * Filters and sorts notifications by priority and recency
 * @param {array} notificationList - Array of notification objects
 * @returns {array} Sorted array of notifications with priority scores
 */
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

/**
 * Extracts top notifications up to the configured limit
 * @param {array} rankedNotifications - Array of ranked notification objects
 * @returns {array} Top N notifications where N = TOP_NOTIFICATIONS_LIMIT
 */
function extractTopRankedNotifications(rankedNotifications) {
  return rankedNotifications.slice(0, TOP_NOTIFICATIONS_LIMIT);
}

/**
 * Fetches notifications from the evaluation service using Bearer token authentication
 * @param {string} bearerToken - The access token for authorization
 * @param {string} loggingAuthToken - Optional bearer token for logging service (overrides env/config)
 * @returns {Promise<array|null>} Array of notifications or null if fetch fails
 */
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

/**
 * Retrieves and ranks top priority notifications from the evaluation service
 * Implements priority-based ranking: Placement (3) > Result (2) > Event (1)
 * Secondary sort by timestamp (newest first)
 * @param {string} loggingAuthToken - Optional bearer token for logging service
 * @returns {Promise<array>} Array of top 10 ranked notifications, or empty array on failure
 */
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
