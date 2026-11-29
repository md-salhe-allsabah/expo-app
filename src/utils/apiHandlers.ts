import axios, { AxiosRequestConfig, Method } from 'axios';

/**
 * Configuration options for making an HTTP request via {@link apiRequest}.
 */
interface RequestOptions {
  /** HTTP request method (defaults to `'GET'`). */
  method?: Method;
  /** Request payload/body for `POST`, `PUT`, or `PATCH` requests. */
  data?: unknown;
  /** Custom HTTP headers to merge with the default headers. */
  headers?: Record<string, string>;
  /** Additional Axios configuration options (e.g., `params`, `signal`, `timeout`). */
  config?: AxiosRequestConfig;
}

/**
 * Sends an HTTP request using Axios and safely handles all errors internally.
 *
 * Automatically sets a 10-second timeout, attaches JSON and User-Agent headers,
 * and returns `null` instead of throwing if a network or HTTP error occurs.
 *
 * @template T - Expected shape of the parsed JSON response data. Defaults to `any`.
 * @param url - The full endpoint URL (or relative path if a global `baseURL` is configured).
 * @param options - Optional request settings including HTTP method, body payload, and headers.
 * @returns A promise that resolves to the typed response payload (`T`), or `null` on failure.
 */
export const apiRequest = async <T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<T | null> => {
  const { method = 'GET', data = null, headers = {}, config = {} } = options;

  try {
    const response = await axios<T>({
      url,
      method,
      ...(data ? { data } : {}),
      timeout: 10000,
      headers: {
        Accept: 'application/json',
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        ...(data ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      ...config,
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (axios.isCancel(error)) {
        return null;
      }

      if (error.code === 'ECONNABORTED') {
        console.warn(`[apiRequest] Timeout reaching ${url}`);
      } else if (!error.response) {
        console.warn(`[apiRequest] Network Error reaching ${url}`);
      } else {
        const errorMessage =
          error.response.data?.error?.message ||
          error.response.data?.message ||
          error.message ||
          'Request failed';
        console.warn(
          `[apiRequest] HTTP ${error.response.status} on ${url}: ${errorMessage}`
        );
      }
    } else {
      console.warn(`[apiRequest] Unexpected error on ${url}:`, error);
    }

    return null;
  }
};
