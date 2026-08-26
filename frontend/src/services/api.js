const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const TOKEN_KEY = 'smart_agri_auth_token';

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

/** Check backend health */
export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Farmer Signup */
export async function signup(payload) {
  const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Farmer Login */
export async function login(payload) {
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
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Farmer Dashboard Summary Statistics */
export async function getDashboardSummary() {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Farmer Analysis History */
export async function getAnalysisHistory(limit = 50, offset = 0) {
  const url = `${API_BASE_URL}/api/history/field-analysis?limit=${limit}&offset=${offset}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get Single Analysis by ID */
export async function getAnalysisById(id) {
  const response = await fetch(`${API_BASE_URL}/api/history/field-analysis/${id}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Delete Single Analysis by ID */
export async function deleteAnalysis(id) {
  const response = await fetch(`${API_BASE_URL}/api/history/field-analysis/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Request AI Field Analysis (Authenticated & Saved) */
export async function getFieldAnalysis(payload) {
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
  const response = await fetch(`${API_BASE_URL}/api/dashboard/home`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** List Farms owned by the authenticated user */
export async function getFarms() {
  const response = await fetch(`${API_BASE_URL}/api/farms`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get a single Farm by ID */
export async function getFarm(farmId) {
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Create a Farm */
export async function createFarm(payload) {
  const response = await fetch(`${API_BASE_URL}/api/farms`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Update a Farm */
export async function updateFarm(farmId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Delete a Farm (cascades its crops) */
export async function deleteFarm(farmId) {
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** List Crops in a Farm */
export async function getFarmCrops(farmId) {
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}/crops`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Get a single Crop by ID */
export async function getCrop(cropId) {
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
}

/** Add a Crop to a Farm */
export async function createCrop(farmId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/farms/${farmId}/crops`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Update a Crop */
export async function updateCrop(cropId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

/** Delete a Crop */
export async function deleteCrop(cropId) {
  const response = await fetch(`${API_BASE_URL}/api/crops/${cropId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(response);
}
