import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

function normalizeApiBase(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

function extractLanHost(candidate: unknown): string | null {
  if (typeof candidate !== 'string' || candidate.trim().length === 0) return null;
  const withoutProtocol = candidate.trim().replace(/^[a-zA-Z+.-]+:\/\//, '');
  const hostPort = withoutProtocol.split('/')[0];
  const host = hostPort.split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  return host;
}

/**
 * Resolves the backend API base URL automatically across Web, Android Emulator,
 * iOS Simulator, and physical devices on Expo Go, with optional override via
 * EXPO_PUBLIC_API_URL.
 */
function resolveApiUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return normalizeApiBase(envUrl);
  }

  const hostCandidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost,
    (Constants as any).manifest2?.extra?.expoClient?.hostUri,
    Constants.linkingUri,
    NativeModules.SourceCode?.scriptURL,
  ];

  for (const candidate of hostCandidates) {
    const host = extractLanHost(candidate);
    if (host) {
      return `http://${host}:5000/api`;
    }
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:5000/api`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

export const API_URL = resolveApiUrl();
console.log('[API] Using backend URL:', API_URL);

async function request(
  path: string,
  options: {
    method?: 'GET' | 'POST';
    token?: string;
    body?: unknown;
  } = {}
) {
  const { method = 'GET', token, body } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Unexpected response from server (${response.status})`);
  }
}

export const api = {
  register: (name: string, email: string, password: string) =>
    request('/auth/register', { method: 'POST', body: { name, email, password } }),

  login: (email: string, password: string) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),

  getProfile: (token: string) => request('/auth/profile', { token }),

  getLeaderboard: () => request('/auth/leaderboard'),

  getProgress: (token: string) => request('/progress', { token }),

  getLessons: () => request('/lessons'),

  getLesson: (lessonId: string) => request(`/lessons/${lessonId}`),

  getQuizByLesson: (lessonId: string) => request(`/quizzes/lesson/${lessonId}`),

  getQuiz: (
    quizId: string,
    moduleNumber?: string | number,
    questionIndices?: string
  ) => {
    const params = new URLSearchParams();
    if (moduleNumber) params.append('moduleNumber', String(moduleNumber));
    if (questionIndices) params.append('questionIndices', questionIndices);
    const qs = params.toString() ? `?${params.toString()}` : '';

    return request(`/quizzes/${quizId}${qs}`);
  },

  submitQuiz: (
    quizId: string,
    answers: number[],
    token: string,
    moduleNumber?: number,
    questionIndices?: number[]
  ) =>
    request(`/quizzes/${quizId}/submit`, {
      method: 'POST',
      token,
      body: { answers, moduleNumber, questionIndices },
    }),

  getLessonAIHelp: (
    title: string,
    content: string,
    mode: 'analogy' | 'jargon',
    customQuery: string,
    token: string
  ) =>
    request('/ai/lesson-helper', {
      method: 'POST',
      token,
      body: { title, content, mode, customQuery },
    }),

  getNextScenario: (token: string) =>
    request('/ai/simulator/next', { method: 'POST', token }),

  evaluateScenario: (
    scenarioTitle: string,
    situation: string,
    chosenOption: any,
    token: string
  ) =>
    request('/ai/simulator/evaluate', {
      method: 'POST',
      token,
      body: { scenarioTitle, situation, chosenOption },
    }),
};
