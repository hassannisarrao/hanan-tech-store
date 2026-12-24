const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getStoredToken() {
  try {
    return localStorage.getItem('hanan-admin-token');
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, token, signal, headers = {} } = options;
  const authToken = token === undefined ? getStoredToken() : token;
  const requestHeaders = { Accept: 'application/json', ...headers };

  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (authToken) requestHeaders.Authorization = `Bearer ${authToken}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = data.details;
    throw error;
  }

  return data;
}

function toQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const healthApi = {
  get: (options = {}) => request('/health', options)
};

export const productsApi = {
  list: (params = {}, options = {}) => request(`/products${toQuery(params)}`, options),
  categories: (options = {}) => request('/products/categories', options),
  get: (identifier, options = {}) => request(`/products/${encodeURIComponent(identifier)}`, options),
  create: (payload, token) => request('/products', { method: 'POST', body: payload, token }),
  update: (id, payload, token) => request(`/products/${id}`, { method: 'PUT', body: payload, token }),
  remove: (id, token) => request(`/products/${id}`, { method: 'DELETE', token })
};

export const ordersApi = {
  create: (payload) => request('/orders', { method: 'POST', body: payload }),
  lookup: (orderNumber, options = {}) => request(`/orders/lookup/${encodeURIComponent(orderNumber)}`, options),
  list: (params = {}, options = {}) => request(`/orders${toQuery(params)}`, options),
  updateStatus: (id, status, token) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: { status }, token })
};

export const authApi = {
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, token: null }),
  me: (token) => request('/auth/me', { token })
};

export const adminApi = {
  stats: (token) => request('/admin/stats', { token })
};

export const inquiriesApi = {
  create: (payload) => request('/inquiries', { method: 'POST', body: payload, token: null }),
  list: (token) => request('/inquiries', { token }),
  remove: (id, token) => request(`/inquiries/${id}`, { method: 'DELETE', token })
};

export const paymentsApi = {
  config: () => request('/payments/config', { token: null }),
  chargeMoyasar: (payload) => request('/payments/moyasar/charge', { method: 'POST', body: payload, token: null }),
  verifyMoyasar: (payload) => request('/payments/moyasar/verify', { method: 'POST', body: payload, token: null })
};

export { request as apiRequest };
