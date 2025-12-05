import { normalizeEmail } from '../../../../shared/validators.js';
import { findByEmail } from '../db/users.js';

export class AuthError extends Error {
  constructor(message = 'invalid_credentials') {
    super(message);
    this.name = 'AuthError';
  }
}

export function authenticate(rawEmail, password) {
  const email = normalizeEmail(rawEmail);
  const user = findByEmail(email);

  if (!user || user.password !== password) {
    throw new AuthError();
  }

  return {
    user: {
      id: user.id,
      email: user.email
    }
  };
}
