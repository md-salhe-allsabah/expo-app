import axios, { AxiosRequestConfig, Method } from 'axios';

/**
 * Configuration options for making an HTTP request via {@link apiRequest}.
 */
interface RequestOptions {
  /** HTTP request method (defaults to `'GET'`). */
  method?: Method;
  /** Request payload/body for `POST`, `PUT`, or `PATCH` requests. */
  data?: unknown;
  /** Custom HTTP headers to merge with the default `'Content-Type': 'application/json'`. */
  headers?: Record<string, string>;
  /** Additional Axios configuration options (e.g., `params`, `signal`, `timeout`). */
  config?: AxiosRequestConfig;
}

/**
 * Sends an HTTP request using Axios and returns the parsed JSON response body.
 *
 * Automatically sets a 10-second timeout, defaults to `application/json` headers,
 * and normalizes Axios/network errors into standard `Error` objects.
 *
 * @template T - Expected shape of the parsed JSON response data. Defaults to `any`.
 * @param url - The full endpoint URL (or relative path if a global `baseURL` is configured).
 * @param options - Optional request settings including HTTP method, body payload, and headers.
 * @returns A promise that resolves directly to the typed response payload (`response.data`).
 * @throws {Error} Throws an error containing the server's error message or fallback network failure text.
 *
 * @example
 * // Simple GET request
 * const user = await apiRequest<User>('https://example.com');
 *
 * @example
 * // POST request with a JSON payload
 * const created = await apiRequest<User>('https://example.com', {
 *   method: 'POST',
 *   data: { name: 'Alex' },
 * });
 */
export const apiRequest = async <T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<T> => {
  const { method = 'GET', data = null, headers = {}, config = {} } = options;

  try {
    const response = await axios<T>({
      url,
      method,
      data,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      ...config,
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Request failed';
      throw new Error(errorMessage);
    }
    throw new Error('An unexpected error occurred');
  }
};
