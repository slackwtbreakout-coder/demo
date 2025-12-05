import test from 'node:test';
import assert from 'node:assert/strict';

import { loginRoute } from '../app/server/src/routes/login.js';

test('loginRoute returns canonical lowercase email', async () => {
  const response = await loginRoute({
    body: {
      email: 'Jane.Doe@Example.com',
      password: 'correct-horse-battery-staple'
    }
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.user.email, 'jane.doe@example.com');
  assert.equal(response.cookies.aa_session.email, 'jane.doe@example.com');
});
