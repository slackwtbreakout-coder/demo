import { normalizeEmail } from '../../../../shared/validators.js';

const users = [
  {
    id: 'user-1',
    email: 'jane.doe@example.com',
    password: 'correct-horse-battery-staple'
  }
];

export function findByEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);
  return users.find((user) => user.email === email) ?? null;
}
