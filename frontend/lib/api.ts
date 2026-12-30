const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const SERVER_API_BASE =
  process.env.API_INTERNAL_URL ||
  (API_BASE.includes('localhost') ||
  API_BASE.includes('127.0.0.1') ||
  API_BASE.includes('trycloudflare.com')
    ? 'http://127.0.0.1:5000/api/v1'
    : API_BASE);

export class ApiClientError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const json = await res.json().catch(() => null);
        const token = json?.data?.accessToken as string | undefined;
        if (token) {
          sessionStorage.setItem('btq_access_token', token);
          return token;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { accessToken?: string } = {}
): Promise<T> {
  const { accessToken, headers, ...rest } = options;

  const storedToken =
    typeof window !== 'undefined' ? sessionStorage.getItem('btq_access_token') : null;
  const effectiveToken = storedToken || accessToken;

  const doRequest = (token?: string | null) =>
    fetch(`${API_BASE}${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });

  let res = await doRequest(effectiveToken);

  const isAuthEndpoint =
    path.startsWith('/auth/refresh') ||
    path.startsWith('/auth/login') ||
    path.startsWith('/auth/admin/login') ||
    path.startsWith('/auth/register');

  if (res.status === 401 && !isAuthEndpoint && typeof window !== 'undefined') {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await doRequest(newToken);
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(
      json?.message || 'Request failed',
      res.status,
      json?.errors
    );
  }

  return json as T;
}

export async function safeServerFetch<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json as T;
  } catch {
    return null;
  }
}
