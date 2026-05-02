const VALID_STACKS = ['frontend', 'backend'];
const VALID_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'];
const VALID_FRONTEND_PACKAGES = [
  'api',
  'component',
  'hook',
  'page',
  'state',
  'style',
  'auth',
  'config',
  'middleware',
  'utils'
];

const LOG_ENDPOINT = 'http://20.207.122.201/evaluation-service/logs';

/**
 * Validates the input parameters for the Log function
 * @param {string} stack - The stack environment (frontend/backend)
 * @param {string} level - The log level (debug/info/warn/error/fatal)
 * @param {string} package_name - The package name
 * @param {string} message - The log message
 * @returns {object} Validation result with isValid and errors array
 */
function validateInputs(stack, level, package_name, message) {
  const errors = [];

  if (!stack || typeof stack !== 'string') {
    errors.push('stack is required and must be a string');
  } else if (!VALID_STACKS.includes(stack)) {
    errors.push(`stack must be one of: ${VALID_STACKS.join(', ')}`);
  }

  if (!level || typeof level !== 'string') {
    errors.push('level is required and must be a string');
  } else if (!VALID_LEVELS.includes(level)) {
    errors.push(`level must be one of: ${VALID_LEVELS.join(', ')}`);
  }

  if (!package_name || typeof package_name !== 'string') {
    errors.push('package_name is required and must be a string');
  } else if (stack === 'frontend' && !VALID_FRONTEND_PACKAGES.includes(package_name)) {
    errors.push(`For frontend stack, package_name must be one of: ${VALID_FRONTEND_PACKAGES.join(', ')}`);
  }

  if (!message || typeof message !== 'string') {
    errors.push('message is required and must be a string');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Gets the bearer token from environment or config
 * @returns {string} The bearer token
 */
function getAuthToken() {
  if (typeof process !== 'undefined' && process.env && process.env.LOG_AUTH_TOKEN) {
    return process.env.LOG_AUTH_TOKEN;
  }

  if (typeof window !== 'undefined' && window.__LOG_CONFIG__ && window.__LOG_CONFIG__.authToken) {
    return window.__LOG_CONFIG__.authToken;
  }

  return null;
}

/**
 * Sends a log entry to the evaluation service
 * @param {string} stack - The stack environment (frontend/backend)
 * @param {string} level - The log level (debug/info/warn/error/fatal)
 * @param {string} package_name - The package name
 * @param {string} message - The log message
 * @param {string} token - Optional bearer token (overrides env/config)
 * @returns {Promise<void>}
 */
async function Log(stack, level, package_name, message, token) {
  const validation = validateInputs(stack, level, package_name, message);

  if (!validation.isValid) {
    console.error('Log validation failed:', validation.errors.join('; '));
    return;
  }

  const authToken = token || getAuthToken();

  if (!authToken) {
    console.error('Log authentication token not provided and not found in environment or config');
    return;
  }

  const payload = {
    stack,
    level,
    package_name,
    message,
    timestamp: new Date().toISOString()
  };

  try {
    const response = await fetch(LOG_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error(`Log request failed with status ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Log request error:', error.message);
  }
}

export default Log;
