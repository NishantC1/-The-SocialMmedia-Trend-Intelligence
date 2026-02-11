const API_BASE = process.env.REACT_APP_API_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const response = await fetch(url, config);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
}

export const api = {
  // Trends
  getTrends: (industry = 'SaaS') =>
    request(`/trends/?industry=${industry}`),

  getTopTrends: (limit = 10, platform = '') =>
    request(`/trends/top?limit=${limit}${platform ? `&platform=${platform}` : ''}`),

  getSaaSInsights: () =>
    request('/trends/saas'),

  analyzeCustom: (data, industry = 'SaaS') =>
    request('/trends/analyze', {
      method: 'POST',
      body: JSON.stringify({ data, industry }),
    }),

  // Captions
  generateCaptions: (keyword, platform = 'twitter', tone = 'professional', count = 3, context = '') =>
    request('/captions/generate', {
      method: 'POST',
      body: JSON.stringify({ keyword, platform, tone, count, context }),
    }),

  batchCaptions: (keywords, platform = 'twitter', tone = 'professional') =>
    request('/captions/batch', {
      method: 'POST',
      body: JSON.stringify({ keywords, platform, tone }),
    }),

  getPlatforms: () => request('/captions/platforms'),
  getTones: () => request('/captions/tones'),

  // Analytics
  getDashboard: () => request('/analytics/dashboard'),
  getSentiment: () => request('/analytics/sentiment'),
  getCategories: () => request('/analytics/categories'),

  // Pipeline
  runPipeline: (industry = 'SaaS', platform = 'twitter', tone = 'professional') =>
    request('/pipeline/run', {
      method: 'POST',
      body: JSON.stringify({ industry, platform, tone }),
    }),

  runCollection: () =>
    request('/pipeline/collect', { method: 'POST' }),

  getPipelineStatus: () => request('/pipeline/status'),
  getPipelineHistory: () => request('/pipeline/history'),
  getCached: () => request('/pipeline/cached'),

  // Health
  getHealth: () => request('/health'),
};
