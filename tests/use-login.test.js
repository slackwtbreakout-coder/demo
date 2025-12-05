import test from 'node:test';
import assert from 'node:assert/strict';

import { useLogin, LoginMismatchError } from '../app/client/src/hooks/useLogin.js';
import { InMemoryHttpClient } from '../app/client/src/services/http.js';
import { loginRoute } from '../app/server/src/routes/login.js';
import { meRoute } from '../app/server/src/routes/me.js';

const buildHttpClient = () =>
  new InMemoryHttpClient({
    loginRoute,
    meHandler: (session) => meRoute(session)
  });

test('useLogin accepts uppercase email submissions', async () => {
  const client = buildHttpClient();

  const result = await useLogin({
    httpClient: client,
    email: 'Jane.Doe@Example.com',
    password: 'correct-horse-battery-staple'
  });

  assert.equal(result.user.email, 'jane.doe@example.com');
  assert.ok(result.session);
});

test('useLogin still guards against mismatched response email', async () => {
  const maliciousClient = new InMemoryHttpClient({
    loginRoute: async ({ body }) => ({
      status: 200,
      body: {
        user: {
          id: 'attacker',
          email: 'evil@example.com'
        }
      },
      cookies: {
        aa_session: {
          email: 'evil@example.com'
        }
      }
    }),
    meHandler: () => ({ status: 200, body: {} })
  });

  await assert.rejects(
    () =>
      useLogin({
        httpClient: maliciousClient,
        email: 'victim@example.com',
        password: 'irrelevant'
      }),
    LoginMismatchError
  );
});
