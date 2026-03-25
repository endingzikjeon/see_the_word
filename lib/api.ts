const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? '요청 실패');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const authApi = {
  signup: (body: { email: string; name: string; organization: string; password: string }) =>
    request<{ access_token: string; user: ApiUser }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ access_token: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  me: () => request<ApiUser>('/auth/me'),
};

export const meetingApi = {
  list: () => request<ApiMeeting[]>('/meetings'),

  create: (title = '새 회의') =>
    request<ApiMeeting>('/meetings', { method: 'POST', body: JSON.stringify({ title }) }),

  get: (id: number) => request<ApiMeeting>(`/meetings/${id}`),

  end: (id: number, title?: string) =>
    request<ApiMeeting>(`/meetings/${id}/end`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    }),

  delete: (id: number) => request<void>(`/meetings/${id}`, { method: 'DELETE' }),

  addSpeaker: (meetingId: number, body: { name: string; color: string }) =>
    request<ApiSpeaker>(`/meetings/${meetingId}/speakers`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  addTranscript: (meetingId: number, body: { speaker_id?: number; text: string }) =>
    request<ApiTranscript>(`/meetings/${meetingId}/transcripts`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  addMemo: (meetingId: number, content: string) =>
    request<ApiMemo>(`/meetings/${meetingId}/memos`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  generateSummary: (meetingId: number) =>
    request<{ summary: string }>(`/meetings/${meetingId}/summary`, { method: 'POST' }),
};

export interface ApiUser {
  id: number;
  email: string;
  name: string;
  organization: string;
}

export interface ApiSpeaker {
  id: number;
  name: string;
  color: string;
}

export interface ApiTranscript {
  id: number;
  speaker_id: number | null;
  text: string;
  timestamp: string;
}

export interface ApiMemo {
  id: number;
  content: string;
  created_at: string;
}

export interface ApiMeeting {
  id: number;
  title: string;
  started_at: string;
  ended_at: string | null;
  speakers: ApiSpeaker[];
  transcripts: ApiTranscript[];
  memos: ApiMemo[];
  summary: string | null;
}