const API_BASE = '/api';

export const fetchPages = async (userId) => {
  const response = await fetch(`${API_BASE}/pages`, {
    headers: { 'x-clerk-user-id': userId }
  });
  return response.json();
};

export const fetchPage = async (id, userId) => {
  const response = await fetch(`${API_BASE}/pages?id=${id}`, {
    headers: { 'x-clerk-user-id': userId }
  });
  return response.json();
};

export const createPage = async (userId, data) => {
  const response = await fetch(`${API_BASE}/pages`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-clerk-user-id': userId 
    },
    body: JSON.stringify(data)
  });
  return response.json();
};

export const updatePage = async (id, userId, data) => {
  const response = await fetch(`${API_BASE}/pages?id=${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'x-clerk-user-id': userId 
    },
    body: JSON.stringify(data)
  });
  return response.json();
};

export const duplicatePage = async (id, userId) => {
  const response = await fetch(`${API_BASE}/pages`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-clerk-user-id': userId 
    },
    body: JSON.stringify({ action: 'duplicate', id })
  });
  return response.json();
};

export const deletePage = async (id, userId) => {
  const response = await fetch(`${API_BASE}/pages?id=${id}`, {
    method: 'DELETE',
    headers: { 'x-clerk-user-id': userId }
  });
  return response.ok;
};

// Public fetching
export const fetchPublicPage = async (slug) => {
  const response = await fetch(`${API_BASE}/public/${slug}`);
  if (!response.ok) throw new Error('Page not found');
  return response.json();
};

export const trackView = async (id) => {
  return fetch(`${API_BASE}/public/${id}/view`, { method: 'POST' });
};

export const submitContact = async (data) => {
  const response = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
};
