// Base API client pointing to Express + MySQL backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export const api = {
  async get(endpoint, params = {}) {
    const url = new URL(`${API_BASE_URL}${endpoint}`);
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null) {
        url.searchParams.append(key, params[key]);
      }
    });

    try {
      const res = await fetch(url.toString(), {
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      return { data, error: res.ok ? null : (data.error || 'Request failed') };
    } catch (err) {
      console.warn(`[API] GET ${endpoint} failed:`, err.message);
      return { data: null, error: err.message };
    }
  },

  async post(endpoint, body = {}) {
    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      return { data, error: res.ok ? null : (data.error || 'Request failed') };
    } catch (err) {
      console.warn(`[API] POST ${endpoint} failed:`, err.message);
      return { data: null, error: err.message };
    }
  },

  async put(endpoint, body = {}) {
    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      return { data, error: res.ok ? null : (data.error || 'Request failed') };
    } catch (err) {
      console.warn(`[API] PUT ${endpoint} failed:`, err.message);
      return { data: null, error: err.message };
    }
  },

  async delete(endpoint) {
    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      return { data, error: res.ok ? null : (data.error || 'Request failed') };
    } catch (err) {
      console.warn(`[API] DELETE ${endpoint} failed:`, err.message);
      return { data: null, error: err.message };
    }
  }
};
