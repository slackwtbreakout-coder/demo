import { normalizeEmail } from '../../../../shared/validators.js';

export class LoginMismatchError extends Error {
  constructor() {
    super('LOGIN_MISMATCH');
    this.name = 'LoginMismatchError';
  }
}

export async function useLogin({ httpClient, email, password }) {
  const formEmailNormalized = normalizeEmail(email);

  const response = await httpClient.post('/api/login', { email, password });
  const loginUser = response.body?.user;

  if (!loginUser) {
    throw new Error('LOGIN_FAILED');
  }

  const serverEmailNormalized = normalizeEmail(loginUser.email);
  const sameEmail = formEmailNormalized === serverEmailNormalized;

  if (!sameEmail) {
    throw new LoginMismatchError();
  }

  const meResponse = await httpClient.get('/api/me');
  if (meResponse.status !== 200) {
    throw new Error('SESSION_INVALID');
  }

  return {
    user: loginUser,
    session: response.cookies.aa_session
  };
}
