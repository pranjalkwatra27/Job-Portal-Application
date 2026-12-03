import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('pathlit_token') ||
      localStorage.getItem('candidex_token') ||
      localStorage.getItem('kuvora_token');

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response ? error.response.status : null;
    const url = error.config ? error.config.url : '';

    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('pathlit_token');
      localStorage.removeItem('candidex_token');

      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login?expired=1';
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred. Please try again.';

    const enhancedError = new Error(message);
    enhancedError.status = status;
    enhancedError.data = error.response?.data;
    enhancedError.errors = error.response?.data?.errors;
    return Promise.reject(enhancedError);
  }
);

export const downloadAuthenticatedBlob = async (endpoint, fallbackFilename = 'document.pdf') => {
  const token =
    localStorage.getItem('pathlit_token') ||
    localStorage.getItem('candidex_token');

  const response = await fetch(`${baseURL}${endpoint}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.message || `Failed to download file (${response.status})`);
  }

  const blob = await response.blob();
  const blobUrl = window.URL.createObjectURL(blob);

  const isPdf = blob.type === 'application/pdf' || fallbackFilename.endsWith('.pdf');
  if (isPdf) {
    const newTab = window.open(blobUrl, '_blank');
    if (newTab) {
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
      return;
    }
  }

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fallbackFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
};

export default api;
