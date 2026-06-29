const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050/api';

interface RequestOptions extends RequestInit {
  data?: any;
}

export class APIError extends Error {
  status: number;
  errors?: any[];

  constructor(message: string, status: number, errors?: any[]) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// Global flag to prevent concurrent refresh requests
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

export const apiRequest = async (endpoint: string, options: RequestOptions = {}): Promise<any> => {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Retrieve token from localStorage if cookie fallback is not used by custom header authorization
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include', // Ensure cookies are sent
  };

  if (options.data) {
    config.body = JSON.stringify(options.data);
  }

  try {
    let response = await fetch(url, config);

    // If 401 Unauthorized (Access token expired), try refreshing token
    if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/register') {
      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (refreshToken) {
          if (!isRefreshing) {
            isRefreshing = true;
            try {
              const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
                credentials: 'include',
              });

              if (refreshRes.ok) {
                const refreshData = await refreshRes.json();
                localStorage.setItem('accessToken', refreshData.accessToken);
                localStorage.setItem('refreshToken', refreshData.refreshToken);
                isRefreshing = false;
                onTokenRefreshed(refreshData.accessToken);
              } else {
                // Refresh failed: clear user and redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                isRefreshing = false;
                window.dispatchEvent(new Event('auth-logout'));
              }
            } catch (err) {
              isRefreshing = false;
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              window.dispatchEvent(new Event('auth-logout'));
            }
          }

          // Return a promise that resolves when the token is refreshed
          return new Promise((resolve) => {
            subscribeTokenRefresh((newToken) => {
              headers.set('Authorization', `Bearer ${newToken}`);
              resolve(fetch(url, config).then(res => handleResponse(res)));
            });
          });
        }
      }
    }

    return await handleResponse(response);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw new APIError('Network error connection failed.', 500);
  }
};

const handleResponse = async (response: Response): Promise<any> => {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message = data?.message || response.statusText || 'An error occurred';
    throw new APIError(message, response.status, data?.errors);
  }

  return data;
};
