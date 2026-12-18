// Typed client for agrixpert-api. schema.d.ts is generated: run `pnpm api:sync` after changing
// API_VERSION. Do not edit schema.d.ts by hand.
import createClient, { type Middleware } from 'openapi-fetch';
import type { components, paths } from './schema';

export type { components, paths };
export type Schemas = components['schemas'];

/** RFC 9457 problem details as returned by the API, with the stable error `code`. */
export interface ApiProblem {
  status: number;
  code: string;
  detail?: string;
  [extra: string]: unknown;
}

export class ApiError extends Error {
  constructor(public readonly problem: ApiProblem) {
    super(problem.detail ?? problem.code);
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  /** Current access token, or null when logged out. */
  getAccessToken: () => string | null | Promise<string | null>;
  language?: () => string;
}

/**
 * Typed client for the AgriXpert REST API. Types come from docs/openapi.yaml, which the backend
 * generates; run `pnpm api-client:generate` after changing any endpoint.
 */
export function createApiClient(options: ApiClientOptions) {
  const client = createClient<paths>({ baseUrl: options.baseUrl });

  const auth: Middleware = {
    async onRequest({ request }) {
      const token = await options.getAccessToken();
      if (token) request.headers.set('Authorization', `Bearer ${token}`);
      if (options.language) request.headers.set('Accept-Language', options.language());
      return request;
    },
  };
  client.use(auth);
  return client;
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** Unwraps an openapi-fetch result: returns data or throws ApiError with the problem details. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.error !== undefined || !result.response.ok) {
    const body = (result.error ?? {}) as Partial<ApiProblem>;
    throw new ApiError({ ...body, status: result.response.status, code: body.code ?? `HTTP_${result.response.status}` });
  }
  return result.data as T;
}
