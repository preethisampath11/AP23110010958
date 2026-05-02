import { getTopNotifications } from './logging_middleware/priorityInbox.js';

/**
 * Formats a notification record for terminal output display
 * @param {object} notifCard - Notification object with Type, Message, Timestamp, priorityScore
 * @param {number} rankPosition - Position in ranked list (1-indexed)
 * @returns {string} Formatted notification string
 */
function formatNotificationForDisplay(notifCard, rankPosition) {
  const { Type, Message, Timestamp, priorityScore } = notifCard;
  return `[${rankPosition}] ${Type} | Score: ${priorityScore} | ${Timestamp} | ${Message}`;
}

/**
 * Displays top notifications in terminal with ranking and metadata
 * @param {array} topNotifications - Array of ranked notification objects
 */
function displayRankedNotifications(topNotifications) {
  if (!Array.isArray(topNotifications) || topNotifications.length === 0) {
    return;
  }

  topNotifications.forEach((notifCard, index) => {
    const displayLine = formatNotificationForDisplay(notifCard, index + 1);
  });
}

/**
 * Main execution function that retrieves and displays priority inbox
 */
async function executeInboxComposition() {
  const topNotifications = await getTopNotifications();
  displayRankedNotifications(topNotifications);
}

executeInboxComposition();
