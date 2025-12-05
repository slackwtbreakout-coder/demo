import { useLogin } from '../hooks/useLogin.js';

export async function handleLoginSubmit({ httpClient, email, password }) {
  return useLogin({ httpClient, email, password });
}
