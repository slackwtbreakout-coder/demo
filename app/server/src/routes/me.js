import { findByEmail } from '../db/users.js';

export function meRoute(session) {
  if (!session?.email) {
    return {
      status: 401,
      body: { error: 'session_not_found' }
    };
  }

  const user = findByEmail(session.email);
  if (!user) {
    return {
      status: 401,
      body: { error: 'session_not_found' }
    };
  }

  return {
    status: 200,
    body: {
      user: {
        id: user.id,
        email: user.email
      }
    }
  };
}
