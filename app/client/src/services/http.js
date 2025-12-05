export class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export class InMemoryHttpClient {
  constructor({ loginRoute, meHandler }) {
    this.loginRoute = loginRoute;
    this.meHandler = meHandler;
    this.session = null;
  }

  async post(path, body) {
    if (path !== '/api/login') {
      throw new HttpError(`Unknown POST ${path}`, 404);
    }
    const response = await this.loginRoute({ body });
    this.session = response.cookies.aa_session;
    return response;
  }

  async get(path) {
    if (path !== '/api/me') {
      throw new HttpError(`Unknown GET ${path}`, 404);
    }

    if (!this.session) {
      throw new HttpError('session_not_found', 401);
    }

    return this.meHandler(this.session);
  }
}
