import { authenticate } from '../services/auth.js';
import { normalizeEmail } from '../../../../shared/validators.js';

export async function loginRoute(request) {
  const { email, password } = request.body ?? {};

  const normalizedEmail = normalizeEmail(email);
  const { user } = authenticate(normalizedEmail, password);

  return {
    status: 200,
    body: { user },
    cookies: {
      aa_session: {
        email: user.email,
        issuedAt: Date.now()
      }
    }
  };
}
