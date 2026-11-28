/**
 * Centralized API Client and Service Layer
 * Eliminates repetitive fetch logic, handles credentials, headers, tokens, and errors consistently.
 */

// Vite substitutes import.meta.env.VITE_API_URL at build time.
// In production behind Nginx reverse proxy, fallback can default to relative '' or window.location.origin.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/**
 * Universal HTTP Request Helper
 */
async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const defaultHeaders = {};

  // Only set Content-Type to JSON if body is not FormData
  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    credentials: 'include', // Include HTTP-only cookies
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  try {
    const res = await fetch(url, config);

    // If unauthorized, clear invalid token
    if (res.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }

    const contentType = res.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const data = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const errorMessage = (data && data.error) || (data && data.message) || `HTTP error ${res.status}`;
      const error = new Error(errorMessage);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err.message);
    throw err;
  }
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body)
    }),
  put: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body)
    }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
  upload: (endpoint, formData, options) =>
    request(endpoint, {
      ...options,
      method: 'POST',
      body: formData
    })
};

// ==========================================
// DOMAIN-SPECIFIC API SERVICES
// ==========================================

export const authApi = {
  login: (email, password) => api.post('/api/v1/auth/login', { email, password }),
  logout: () => api.post('/api/v1/auth/logout'),
  getMe: () => api.get('/api/v1/auth/me')
};

export const profileApi = {
  get: () => api.get('/api/v1/profile'),
  update: (formData) => api.put('/api/v1/profile', formData)
};

export const projectsApi = {
  getAll: () => api.get('/api/v1/projects'),
  getBySlug: (slug) => api.get(`/api/v1/projects/${slug}`),
  create: (formData) => api.post('/api/v1/projects', formData),
  update: (id, formData) => api.put(`/api/v1/projects/${id}`, formData),
  delete: (id) => api.delete(`/api/v1/projects/${id}`)
};

export const experienceApi = {
  getAll: () => api.get('/api/v1/experience'),
  create: (data) => api.post('/api/v1/experience', data),
  update: (id, data) => api.put(`/api/v1/experience/${id}`, data),
  delete: (id) => api.delete(`/api/v1/experience/${id}`)
};

export const educationApi = {
  getAll: () => api.get('/api/v1/education'),
  create: (data) => api.post('/api/v1/education', data),
  update: (id, data) => api.put(`/api/v1/education/${id}`, data),
  delete: (id) => api.delete(`/api/v1/education/${id}`)
};

export const certificationsApi = {
  getAll: () => api.get('/api/v1/certifications'),
  create: (formData) => api.post('/api/v1/certifications', formData),
  update: (id, formData) => api.put(`/api/v1/certifications/${id}`, formData),
  delete: (id) => api.delete(`/api/v1/certifications/${id}`)
};

export const skillsApi = {
  getAll: () => api.get('/api/v1/skills'),
  create: (data) => api.post('/api/v1/skills', data),
  update: (id, data) => api.put(`/api/v1/skills/${id}`, data),
  delete: (id) => api.delete(`/api/v1/skills/${id}`)
};

export const contactApi = {
  submit: (formData) => api.post('/api/v1/contact', formData),
  getAll: () => api.get('/api/v1/contact'),
  updateStatus: (id, read) => api.put(`/api/v1/contact/${id}`, { read }),
  delete: (id) => api.delete(`/api/v1/contact/${id}`)
};
