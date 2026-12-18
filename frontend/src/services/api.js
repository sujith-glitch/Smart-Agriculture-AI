const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||
  (['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://127.0.0.1:8000'
    : '');
// Deployed note: when served from a non-local origin without VITE_API_BASE_URL,
// calls use same-origin /api/* which the Vercel rewrite proxies to the backend.

const TOKEN_KEY = 'smart_agri_auth_token';
const DEMO_FLAG_KEY = 'smart_agri_demo_mode';
export const DEMO_TOKEN = 'demo-token-no-backend';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(DEMO_FLAG_KEY);
}

export function isDemoMode() {
  return localStorage.getItem(DEMO_FLAG_KEY) === '1' || getAuthToken() === DEMO_TOKEN;
}

function enableDemoMode() {
  localStorage.setItem(DEMO_FLAG_KEY, '1');
  setAuthToken(DEMO_TOKEN);
}

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

/* ===================== DEMO MOCK DATA ===================== */
const DEMO_USER = {
  id: 1,
  email: 'demo.farmer@harvesta.app',
  full_name: 'Aanya Sharma',
  is_verified: true,
  created_at: '2026-07-12T08:24:00Z',
};

const DEMO_FARM = {
  id: 1,
  name: 'Greenfield Acres',
  location: 'Coimbatore',
  state: 'Tamil Nadu',
  size_acres: 18.5,
  created_at: '2026-07-12T08:30:00Z',
};

const DEMO_CROPS = [
  { id: 1, farm_id: 1, name: 'Basmati Rice', variety: 'Pusa 1121', planting_date: '2026-06-04', growth_stage: 'Tillering', health_status: 'healthy', days_to_harvest: 64, area_acres: 6.2, notes: 'Routine monitoring; field looks lush after last rain.' },
  { id: 2, farm_id: 1, name: 'Sweet Corn', variety: 'Sugar Bantam', planting_date: '2026-06-22', growth_stage: 'Vegetative', health_status: 'needs attention', days_to_harvest: 88, area_acres: 4.5, notes: 'Minor nitrogen deficiency noticed on northern rows.' },
  { id: 3, farm_id: 1, name: 'Tomato', variety: 'Heirloom Roma', planting_date: '2026-07-01', growth_stage: 'Flowering', health_status: 'healthy', days_to_harvest: 52, area_acres: 3.0, notes: 'Pollinator activity good; staking scheduled next week.' },
  { id: 4, farm_id: 1, name: 'Cotton', variety: 'Bt-Bunny', planting_date: '2026-05-18', growth_stage: 'Boll', health_status: 'critical', days_to_harvest: 35, area_acres: 4.8, notes: 'Bollworm pressure detected; scout daily.' },
];

const DEMO_SUMMARY = {
  total_analyses: 24,
  irrigation_required_count: 6,
  monitor_count: 8,
  no_irrigation_needed_count: 10,
  high_priority_count: 3,
  latest_analysis_timestamp: '2026-08-26T03:42:00Z',
};

const DEMO_HOME = {
  farm: DEMO_FARM,
  total_crops: DEMO_CROPS.length,
  overall_health_percent: 78,
  recent_crops: DEMO_CROPS.slice(0, 4).map((c) => ({ id: c.id, name: c.name, health_status: c.health_status })),
};

const DEMO_HISTORY = [
  {
    id: 1001,
    crop_type: 'Basmati Rice',
    location: 'Coimbatore, Tamil Nadu',
    created_at: '2026-08-26T03:42:00Z',
    weather: { temperature: 31.4, humidity: 72, rainfall: 4.2, description: 'Light rain' },
    soil: { moisture: 38.5, ph: 6.4, temperature: 27.1 },
    analysis: {
      status: 'IRRIGATION_REQUIRED',
      priority: 'HIGH',
      irrigation_volume_liters: 1240,
      soil_moisture_status: 'Below optimal',
      recommendation: 'Apply 1240 L/acre within the next 24 hours. Soil moisture is at 38.5% — below the 45% threshold for tillering rice.',
      risk_factors: ['Low rainfall in last 72h', 'High evapotranspiration forecast'],
      next_check_hours: 24,
    },
  },
  {
    id: 1002,
    crop_type: 'Sweet Corn',
    location: 'Coimbatore, Tamil Nadu',
    created_at: '2026-08-25T11:10:00Z',
    weather: { temperature: 28.7, humidity: 81, rainfall: 12.6, description: 'Cloudy' },
    soil: { moisture: 52.4, ph: 6.7, temperature: 25.9 },
    analysis: {
      status: 'MONITOR',
      priority: 'MEDIUM',
      irrigation_volume_liters: 0,
      soil_moisture_status: 'Adequate',
      recommendation: 'No irrigation needed for 48 hours. Watch for nitrogen deficiency on north rows.',
      risk_factors: ['Mild nutrient imbalance'],
      next_check_hours: 48,
    },
  },
  {
    id: 1003,
    crop_type: 'Cotton',
    location: 'Coimbatore, Tamil Nadu',
    created_at: '2026-08-24T16:05:00Z',
    weather: { temperature: 33.1, humidity: 58, rainfall: 0, description: 'Clear' },
    soil: { moisture: 29.8, ph: 6.5, temperature: 30.2 },
    analysis: {
      status: 'IRRIGATION_REQUIRED',
      priority: 'HIGH',
      irrigation_volume_liters: 2100,
      soil_moisture_status: 'Critical low',
      recommendation: 'Boll development stage needs urgent water. Apply 2100 L/acre today; bollworm scouting advised.',
      risk_factors: ['No rainfall last 5 days', 'Critical boll stage', 'Pest pressure'],
      next_check_hours: 12,
    },
  },
  {
    id: 1004,
    crop_type: 'Tomato',
    location: 'Coimbatore, Tamil Nadu',
    created_at: '2026-08-22T09:30:00Z',
    weather: { temperature: 27.6, humidity: 76, rainfall: 6.4, description: 'Showers' },
    soil: { moisture: 48.1, ph: 6.6, temperature: 26.0 },
    analysis: {
      status: 'NO_IRRIGATION_NEEDED',
      priority: 'LOW',
      irrigation_volume_liters: 0,
      soil_moisture_status: 'Optimal',
      recommendation: 'Field is healthy and well-watered. Re-check in 3 days.',
      risk_factors: [],
      next_check_hours: 72,
    },
  },
];

function mockFieldAnalysis(payload) {
  return {
    id: 1005,
    crop_type: payload.crop_type || 'Wheat',
    location: 'Coimbatore, Tamil Nadu',
    created_at: new Date().toISOString(),
    weather: { temperature: 30.2, humidity: 68, rainfall: 1.8, description: 'Partly cloudy' },
    soil: {
      moisture: Number(payload.current_soil_moisture) || 36.5,
      ph: Number(payload.soil_ph) || 6.4,
      temperature: Number(payload.soil_temperature) || 27.4,
    },
    analysis: {
      status: 'IRRIGATION_REQUIRED',
      priority: 'HIGH',
      irrigation_volume_liters: 980,
      soil_moisture_status: 'Below optimal',
      recommendation: `Apply 980 L/acre within 24h to bring soil moisture above the 45% threshold for ${payload.crop_type || 'your crop'}.`,
      risk_factors: ['Low recent rainfall', 'High evapotranspiration forecast'],
      next_check_hours: 24,
    },
  };
}

function mockIrrigation(payload) {
  return {
    id: 1006,
    crop_type: payload.crop_type || 'Wheat',
    created_at: new Date().toISOString(),
    weather: { temperature: Number(payload.temperature) || 30, humidity: Number(payload.humidity) || 65, rainfall: Number(payload.rainfall) || 2 },
    soil: { moisture: Number(payload.current_soil_moisture) || 36, ph: Number(payload.soil_ph) || 6.5, temperature: Number(payload.soil_temperature) || 27 },
    analysis: {
      status: 'IRRIGATION_REQUIRED',
      priority: 'MEDIUM',
      irrigation_volume_liters: 760,
      soil_moisture_status: 'Below optimal',
      recommendation: 'Apply 760 L/acre within the next 18 hours based on the manual inputs provided.',
      risk_factors: ['Manual weather inputs', 'Soil moisture below 40%'],
      next_check_hours: 18,
    },
  };
}

function getHeaders(extraHeaders = {}) {
  const headers = {
    'Accept': 'application/json',
    ...extraHeaders,
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(response) {
  if (response.status === 401) {
    clearAuthToken();
    let detail = 'Session expired or unauthorized. Please log in again.';
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) detail = errJson.detail;
    } catch {
      // Fallback
    }
    const err = new Error(detail);
    err.isAuthError = true;
    err.status = 401;
    throw err;
  }

  if (response.status === 403) {
    let detail = 'Access forbidden. Verification required.';
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) detail = errJson.detail;
    } catch {
      // Fallback
    }
    const err = new Error(detail);
    err.isForbidden = true;
    err.status = 403;
    throw err;
  }

  if (!response.ok) {
    let errorDetail = `Request failed with status ${response.status}`;
    try {
      const errorJson = await response.json();
      if (errorJson && errorJson.detail) {
        if (typeof errorJson.detail === 'string') {
          errorDetail = errorJson.detail;
        } else if (Array.isArray(errorJson.detail)) {
          errorDetail = errorJson.detail.map(e => e.msg || e.detail).join('; ');
        }
      }
    } catch {
      // Fallback
    }
    const err = new Error(errorDetail);
    err.status = response.status;
    throw err;
  }

  return response.json();
}

/** Farmer Demo Login — works without any backend. */
export async function demoLogin() {
  await wait(280);
  enableDemoMode();
  return { access_token: DEMO_TOKEN, user: DEMO_USER };
}

/** Check backend health */
export async function checkHealth() {
  if (isDemoMode()) { await wait(150); return { status: 'ok' }; }
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Check whether Google login is configured on this server */
export async function googleStatus() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/google/status`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) return { configured: false };
    return await response.json();
  } catch {
    return { configured: false };
  }
}

/** Full URL that starts the Google OAuth login flow (browser redirect) */
export function googleLoginUrl() {
  const callbackPage = `${window.location.origin}/auth/google/callback`;
  return `${API_BASE_URL}/api/auth/google/login?redirect_uri=${encodeURIComponent(callbackPage)}`;
}

/** Farmer Signup */
export async function signup(payload) {
  if (isDemoMode()) { await wait(280); return { access_token: DEMO_TOKEN, user: DEMO_USER }; }
  const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Farmer Login */
export async function login(payload) {
  // Demo bypass — no network call needed.
  if (payload && (payload.email === 'demo' || payload.email === 'demo@harvesta.app' || payload.email === 'demo.farmer@harvesta.app')) {
    await wait(280);
    enableDemoMode();
    return { access_token: DEMO_TOKEN, user: DEMO_USER };
  }
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(response);
  if (data.access_token) {
    setAuthToken(data.access_token);
  }
  return data;
}

/** Verify Email via token and set password */
export async function verifyEmailToken(token, password) {
  const url = `${API_BASE_URL}/api/auth/verify-email`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
  return handleResponse(response);
}

/** Resend Email Verification */
export async function resendVerificationEmail(email) {
  if (isDemoMode()) { await wait(280); return { message: 'Demo mode: verification email is not actually sent.' }; }
  const response = await fetch(`${API_BASE_URL}/api/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return handleResponse(response);
}

/** Request Password Reset Link */
export async function forgotPassword(email) {
  const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return handleResponse(response);
}

/** Reset Password via token from reset email link */
export async function resetPassword(token, newPassword) {
  const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ token, new_password: newPassword }),
  });
  return handleResponse(response);
}

/** Get Current User Profile */
export async function getMe() {
  if (isDemoMode()) { await wait(200); return DEMO_USER; }
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Farmer Dashboard Summary Statistics */
export async function getDashboardSummary() {
  if (isDemoMode()) { await wait(200); return { ...DEMO_SUMMARY }; }
  const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Farmer Analysis History */
export async function getAnalysisHistory(limit = 50, offset = 0) {
  if (isDemoMode()) { await wait(220); return DEMO_HISTORY.slice(offset, offset + limit); }
  const url = `${API_BASE_URL}/api/history/field-analysis?limit=${limit}&offset=${offset}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Single Analysis by ID */
export async function getAnalysisById(id) {
  if (isDemoMode()) { await wait(180); return DEMO_HISTORY.find((h) => h.id === Number(id)) || DEMO_HISTORY[0]; }
  const response = await fetch(`${API_BASE_URL}/api/history/field-analysis/${id}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Delete Single Analysis by ID */
export async function deleteAnalysis(id) {
  if (isDemoMode()) { await wait(180); return { success: true, id }; }
  const response = await fetch(`${API_BASE_URL}/api/history/field-analysis/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Request AI Field Analysis (Authenticated & Saved) */
export async function getFieldAnalysis(payload) {
  if (isDemoMode()) { await wait(900); return mockFieldAnalysis(payload); }
  const response = await fetch(`${API_BASE_URL}/api/ai/field-analysis`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      crop_type: String(payload.crop_type),
      current_soil_moisture: Number(payload.current_soil_moisture),
      soil_ph: Number(payload.soil_ph),
      soil_temperature: Number(payload.soil_temperature),
    }),
  });
  return handleResponse(response);
}

/** Request Irrigation Recommendation (Manual inputs, Phase 6) */
export async function getIrrigationRecommendation(payload) {
  if (isDemoMode()) { await wait(900); return mockIrrigation(payload); }
  const response = await fetch(`${API_BASE_URL}/api/ai/irrigation-recommendation`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      crop_type: String(payload.crop_type),
      temperature: Number(payload.temperature),
      humidity: Number(payload.humidity),
      rainfall: Number(payload.rainfall),
      current_soil_moisture: Number(payload.current_soil_moisture),
      soil_ph: Number(payload.soil_ph),
      soil_temperature: Number(payload.soil_temperature),
    }),
  });
  return handleResponse(response);
}

/* ===================== Farm Management (Phase 2) ===================== */

/** Get Authenticated User's Home Overview (farm, crops, harvests, analyses) */
export async function getDashboardHome() {
  if (isDemoMode()) { await wait(220); return { ...DEMO_HOME }; }
  const response = await fetch(`${API_BASE_URL}/api/dashboard/home`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** List Farms owned by the authenticated user */
export async function getFarms() {
  if (isDemoMode()) { await wait(220); return [{ ...DEMO_FARM }]; }
  const response = await fetch(`${API_BASE_URL}/api/farms`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get a single Farm by ID */
export async function getFarm(farmId) {
  if (isDemoMode()) { await wait(200); return { ...DEMO_FARM, id: Number(farmId) || DEMO_FARM.id }; }
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Create a Farm */
export async function createFarm(payload) {
  if (isDemoMode()) { await wait(320); return { ...DEMO_FARM, ...payload, id: 99 }; }
  const response = await fetch(`${API_BASE_URL}/api/farms`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Update a Farm */
export async function updateFarm(farmId, payload) {
  if (isDemoMode()) { await wait(320); return { ...DEMO_FARM, ...payload, id: Number(farmId) || DEMO_FARM.id }; }
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Delete a Farm (cascades its crops) */
export async function deleteFarm(farmId) {
  if (isDemoMode()) { await wait(320); return { success: true, id: Number(farmId) }; }
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** List Crops in a Farm */
export async function getFarmCrops(farmId) {
  if (isDemoMode()) { await wait(220); return DEMO_CROPS.map((c) => ({ ...c, farm_id: Number(farmId) || c.farm_id })); }
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}/crops`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get a single Crop by ID */
export async function getCrop(cropId) {
  if (isDemoMode()) { await wait(200); return DEMO_CROPS.find((c) => c.id === Number(cropId)) || { ...DEMO_CROPS[0], id: Number(cropId) }; }
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Add a Crop to a Farm */
export async function createCrop(farmId, payload) {
  if (isDemoMode()) { await wait(320); return { ...DEMO_CROPS[0], ...payload, id: 99, farm_id: Number(farmId) }; }
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}/crops`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Update a Crop */
export async function updateCrop(cropId, payload) {
  if (isDemoMode()) { await wait(320); return { ...DEMO_CROPS[0], ...payload, id: Number(cropId) }; }
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Delete a Crop */
export async function deleteCrop(cropId) {
  if (isDemoMode()) { await wait(320); return { success: true, id: Number(cropId) }; }
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}
