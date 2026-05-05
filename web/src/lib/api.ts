const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getToken(): string | null {
  return localStorage.getItem('token');
}

export function getUser(): any | null {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData (browser will set multipart boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    logout();
    throw new Error('Sessão expirada');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erro inesperado' }));
    throw new Error(error.message || 'Erro na requisição');
  }

  return response.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  },
  employees: {
    list: (search?: string) => apiFetch(`/employees${search ? `?search=${search}` : ''}`),
    get: (id: string) => apiFetch(`/employees/${id}`),
    create: (data: any) => apiFetch('/employees', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => apiFetch(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  departments: {
    list: () => apiFetch('/departments'),
  },
  documentTypes: {
    list: () => apiFetch('/document-types'),
    create: (data: any) => apiFetch('/document-types', { method: 'POST', body: JSON.stringify(data) }),
  },
  documents: {
    list: (filters?: Record<string, string>) => {
      const params = new URLSearchParams(filters || {}).toString();
      return apiFetch(`/documents${params ? `?${params}` : ''}`);
    },
    upload: (formData: FormData) => apiFetch('/documents/upload', { method: 'POST', body: formData }),
    get: (id: string) => apiFetch(`/documents/${id}`),
    getVersionUrl: (versionId: string) => apiFetch(`/documents/version/${versionId}/url`),
  },
  signature: {
    getSession: (id: string) => apiFetch(`/signatures/session/${id}`),
    confirm: (sessionId: string, pin: string) =>
      apiFetch('/signatures/confirm', { method: 'POST', body: JSON.stringify({ sessionId, pin }) }),
    createSession: (data: { employeeId: string; documentVersionId: string; authMethod: string }) =>
      apiFetch('/signatures/session', { method: 'POST', body: JSON.stringify(data) }),
  },
  auditLogs: {
    list: (filters?: Record<string, string>) => {
      const params = new URLSearchParams(filters || {}).toString();
      return apiFetch(`/audit-logs${params ? `?${params}` : ''}`);
    },
  },
  users: {
    list: () => apiFetch('/users'),
    getProfiles: () => apiFetch('/users/profiles'),
    create: (data: any) => apiFetch('/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => apiFetch(`/users/${id}`, { method: 'DELETE' }),
  },
};
