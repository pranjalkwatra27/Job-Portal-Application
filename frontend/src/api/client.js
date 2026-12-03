import { api, downloadAuthenticatedBlob } from '../services/api';

export const apiClient = async (endpoint, options = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  const headers = options.headers || {};
  let data = options.body;

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch (e) {}
  }

  const config = {
    method,
    url: endpoint,
    headers,
    data,
  };

  return await api(config);
};

export { api, downloadAuthenticatedBlob };
export default apiClient;
