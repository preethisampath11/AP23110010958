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

const LOG_ENDPOINT = '/evaluation-service/logs';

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

async function Log(stack, level, package_name, message, token) {
  const validation = validateInputs(stack, level, package_name, message);

  if (!validation.isValid) {
    return;
  }

  if (!token) {
    return;
  }

  const payload = {
    stack,
    level,
    package_name,
    message
  };

  try {
    await fetch(LOG_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
  } catch (networkFailure) {
  }
}

export default Log;
