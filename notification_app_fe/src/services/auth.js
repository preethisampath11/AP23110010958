import Log from './logger';

const EMAIL = 'preethisampath_doddi@srmap.edu.in';
const NAME = 'doddi preethi sampath';
const ROLL_NO = 'ap23110010958';
const ACCESS_CODE = 'QkbpxH';
const CLIENT_ID = 'ddf1105b-6a3a-4513-a5c0-646baf0dc209';
const CLIENT_SECRET = 'WVyHABVannbhZxbN';

const AUTH_ENDPOINT = '/evaluation-service/auth';

function validateCredentialsConfiguration() {
  const missingFields = [];
  
  if (!EMAIL) missingFields.push('EMAIL');
  if (!NAME) missingFields.push('NAME');
  if (!ROLL_NO) missingFields.push('ROLL_NO');
  if (!ACCESS_CODE) missingFields.push('ACCESS_CODE');
  if (!CLIENT_ID) missingFields.push('CLIENT_ID');
  if (!CLIENT_SECRET) missingFields.push('CLIENT_SECRET');

  return {
    isValid: missingFields.length === 0,
    missingFields
  };
}

function buildAuthenticationPayload() {
  return {
    email: EMAIL,
    name: NAME,
    rollNo: ROLL_NO,
    accessCode: ACCESS_CODE,
    clientID: CLIENT_ID,
    clientSecret: CLIENT_SECRET
  };
}

async function getToken(authToken) {
  const credentialValidation = validateCredentialsConfiguration();

  if (!credentialValidation.isValid) {
    await Log('frontend', 'error', 'auth', `Missing required authentication credentials: ${credentialValidation.missingFields.join(', ')}`, authToken);
    return null;
  }

  const authenticationPayload = buildAuthenticationPayload();

  await Log('frontend', 'debug', 'auth', 'Initiating authentication request to evaluation service', authToken);

  try {
    const authenticationResponse = await fetch(AUTH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(authenticationPayload)
    });

    if (!authenticationResponse.ok) {
      const errorResponseText = await authenticationResponse.text();
      await Log('frontend', 'error', 'auth', `Authentication service returned status ${authenticationResponse.status}: ${errorResponseText}`, authToken);
      return null;
    }

    const authenticationResponseData = await authenticationResponse.json();
    const accessToken = authenticationResponseData?.access_token;

    if (!accessToken) {
      await Log('frontend', 'error', 'auth', 'Authentication service response missing access_token field', authToken);
      return null;
    }

    await Log('frontend', 'info', 'auth', 'Successfully retrieved access token from authentication service', authToken);
    return accessToken;
  } catch (networkError) {
    await Log('frontend', 'error', 'auth', `Network error during authentication: ${networkError.message}`, authToken);
    return null;
  }
}

export { getToken };
