const rawBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export const API_BASE = rawBase;

export class ApiError extends Error {
  constructor(message, { status = 0, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

async function request(path, { method = 'GET', body, token, timeoutMs = 30000 } = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new ApiError('Backend API returned non-JSON response', {
        status: response.status,
        isNetworkError: true,
      });
    }

    const data = await response.json();
    if (!response.ok) {
      throw new ApiError(data?.error || `Request failed (${response.status})`, {
        status: response.status,
        isNetworkError: response.status >= 502,
      });
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error?.message || 'Unable to reach Node.js backend', {
      status: 0,
      isNetworkError: true,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export const api = {
  health: () => request('/health', { timeoutMs: 45000 }),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    if (params.sort) qs.set('sort', params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/products${suffix}`);
  },
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  adminLogin: (payload) => request('/auth/admin-login', { method: 'POST', body: payload }),
  getMe: (token) => request('/auth/me', { token }),
  createOrder: (payload, token) => request('/orders', { method: 'POST', body: payload, token }),
  getMyOrders: (token) => request('/orders/mine', { token }),
  trackOrder: (orderNumber) => request(`/orders/track/${encodeURIComponent(orderNumber)}`),
  subscribeNewsletter: (payload) => request('/subscribers', { method: 'POST', body: payload }),
  getCmsMedia: () => request('/cms'),
  updateCmsMedia: (payload, token) => request('/cms', { method: 'PUT', body: payload, token, timeoutMs: 15000 }),
  getKhqrPublicStatus: () => request('/payments/khqr/public-status'),
  generateKhqr: (payload) => request('/payments/khqr/generate', { method: 'POST', body: payload, timeoutMs: 10000 }),
  checkKhqrStatus: (payload) => request('/payments/khqr/check', { method: 'POST', body: payload, timeoutMs: 12000 }),
  cancelKhqrOrder: (payload, token) => request('/payments/khqr/cancel', { method: 'POST', body: payload, token }),
  saveAdminBakongConfig: (payload, token) => request('/admin/bakong', { method: 'PUT', body: payload, token, timeoutMs: 12000 }),
  renewAdminBakongToken: (payload, token) => request('/admin/bakong/renew', { method: 'POST', body: payload, token, timeoutMs: 12000 }),
  saveAdminTelegramConfig: (payload, token) => request('/admin/telegram', { method: 'PUT', body: payload, token, timeoutMs: 12000 }),
  testAdminTelegramConfig: (payload, token) => request('/admin/telegram/test', { method: 'POST', body: payload, token, timeoutMs: 12000 }),
  detectAdminTelegramChats: (payload, token) => request('/admin/telegram/detect-chat', { method: 'POST', body: payload, token, timeoutMs: 12000 }),
  getAdminOverview: (token) => request('/admin/overview', { token }),
  createAdminProduct: (payload, token) => request('/products', { method: 'POST', body: payload, token, timeoutMs: 15000 }),
  updateAdminProduct: (id, payload, token) => request(`/products/${id}`, { method: 'PUT', body: payload, token, timeoutMs: 15000 }),
  deleteAdminProduct: (id, token) => request(`/products/${id}`, { method: 'DELETE', token }),
  updateOrderStatus: (orderNumber, payload, token) =>
    request(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      body: payload,
      token,
    }),
  deleteAdminOrder: (orderNumber, token) =>
    request(`/admin/orders/${encodeURIComponent(orderNumber)}`, {
      method: 'DELETE',
      token,
    }),
  confirmAdminSession: (orderNumber, payload, token) =>
    request(`/admin/sessions/${encodeURIComponent(orderNumber)}/confirm`, {
      method: 'POST',
      body: payload || {},
      token,
    }),
  deleteAdminSession: (orderNumber, token) =>
    request(`/admin/sessions/${encodeURIComponent(orderNumber)}`, {
      method: 'DELETE',
      token,
    }),
};
