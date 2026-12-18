# 🚀 DEPLOYMENT GUIDE — Smart Agriculture AI (Harvesta UI v2.1)

This guide deploys the FULL stack: **Vercel (frontend) + Render (backend + database) + Google login**.

---

## Architecture

| Piece | Platform | URL |
|-------|----------|-----|
| Frontend (React + Vite) | Vercel | `https://<your-app>.vercel.app` |
| Backend (FastAPI) | Render | `https://smart-agriculture-api.onrender.com` |
| Database (PostgreSQL) | Render | auto-provisioned by `render.yaml` |
| Google OAuth | Google Cloud Console | redirect → Render callback |
| Email (verification/reset) | Gmail SMTP | App Password |

The Vercel deployment includes `frontend/vercel.json`, which **proxies all `/api/*` requests
to the Render backend** — so there are no CORS problems and the frontend always finds the API.

---

## STEP 1 — Push this code to GitHub

The repository: `https://github.com/sujith-glitch/Smart-Agriculture-AI` (branch `main`).

If you started from the ZIP instead:
```bash
cd Smart-Agriculture-AI
git init && git add . && git commit -m "Harvesta UI v2.1 + Google login"
git remote add origin https://github.com/sujith-glitch/Smart-Agriculture-AI.git
git push -u origin main   # (use your own repo URL if different)
```

---

## STEP 2 — Deploy the Backend on Render (FREE)

1. Go to **https://dashboard.render.com** → **New → Blueprint**
2. Select the repository `Smart-Agriculture-AI`
3. Render reads `render.yaml` and creates:
   - Web service `smart-agriculture-api` (Python, free plan)
   - PostgreSQL database `smart-agriculture-db` (free plan)
4. When prompted for secret values, enter:

| Key | Value |
|-----|-------|
| `JWT_SECRET_KEY` | any long random string (e.g. run `openssl rand -hex 32`) |
| `SMTP_USERNAME` | your Gmail address (or leave EMPTY for auto-verify mode) |
| `SMTP_PASSWORD` | Gmail **App Password** (or leave EMPTY) |
| `SMTP_FROM_EMAIL` | sender email shown in the emails |
| `FRONTEND_URL` | your Vercel URL from STEP 3, e.g. `https://smart-agriculture-ai.vercel.app` |
| `GOOGLE_CLIENT_ID` | from STEP 4 (or leave EMPTY to hide the Google button) |
| `GOOGLE_CLIENT_SECRET` | from STEP 4 |

> **Offline mode:** if SMTP values are empty, new signups are **auto-verified** and can log
> in immediately (nothing gets stuck). If you fill them later, real verification emails
> start flowing.

5. Deploy. The API health check: `https://smart-agriculture-api.onrender.com/api/health`

---

## STEP 3 — Deploy the Frontend on Vercel

### Option A (done for you): Vercel project linked to GitHub
The project is created with **Root Directory = `frontend`**. Every `git push` to `main`
auto-deploys.

### Option B (manual):
1. https://vercel.com → **Add New → Project** → import `Smart-Agriculture-AI`
2. **Root Directory: `frontend`** (IMPORTANT — the app lives in `frontend/`)
3. Framework: auto-detected (Vite). Click Deploy.
4. If your Render service has a **different URL**, update the rewrite destination in
   `frontend/vercel.json` (one line) and push.

No environment variables are needed — the frontend talks to `/api/*` on its own domain,
and `frontend/vercel.json` proxies those calls to the Render backend.

---

## STEP 4 — Enable Google Login ("Continue with Google")

New users can sign in with their Google account in one click.

### 4.1 Create Google OAuth credentials
1. Go to **https://console.cloud.google.com/** → sign in with YOUR Gmail
2. Create (or select) a project, e.g. "smart-agriculture-ai"
3. **APIs & Services → OAuth consent screen**:
   - User type: **External** → Create
   - App name: `Smart Agriculture AI`, support email: yours
   - Add scopes: `email`, `profile`, `openid` (email + userinfo basics)
   - Add yourself as a **test user** (while the app is in testing mode)
   - Save. (You can "Publish app" later for all users.)
4. **APIs & Services → Credentials → Create Credentials → OAuth Client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins**:
     ```
     https://smart-agriculture-api.onrender.com
     http://localhost:8000
     ```
   - **Authorized redirect URIs** (must match EXACTLY):
     ```
     https://smart-agriculture-api.onrender.com/api/auth/google/callback
     http://localhost:8000/api/auth/google/callback
     ```
5. Copy the **Client ID** and **Client Secret**.

### 4.2 Add them to Render
Render dashboard → your service → **Environment**:
```
GOOGLE_CLIENT_ID     = <your client id>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET = <your client secret
GOOGLE_REDIRECT_URI  = https://smart-agriculture-api.onrender.com/api/auth/google/callback
```
(values already preconfigured in `render.yaml`; just paste the secrets)

Redeploy the service. The **Continue with Google** button now appears on the
Login and Signup pages automatically.

### How it works
- User clicks the button → backend `/api/auth/google/login` → Google consent screen
- Google returns to the backend callback → the user's Google email is verified instantly
- Account created/linked (verified) → browser lands on
  `https://<frontend>/auth/google/callback?token=...` → logged into the dashboard

### Google login on localhost
Set the same credentials in `backend/.env`:
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```
and run the backend; the local button uses `http://localhost:8000/api/auth/google/callback`
(whitelisted above).

---

## STEP 5 — Real email verification (Gmail SMTP)

1. Google Account → Security → **2-Step Verification** → enable
2. Then: **App Passwords** → create one for "Mail"
3. Render → Environment:
```
SMTP_USERNAME   = yourgmail@gmail.com
SMTP_PASSWORD   = <16-char app password>
SMTP_FROM_EMAIL = yourgmail@gmail.com
FRONTEND_URL    = https://<your-vercel-app>.vercel.app
```
4. Redeploy. New signups now receive real verification emails, and password reset works too.

---

## Verification checklist

After everything is deployed:

- [ ] `https://smart-agriculture-api.onrender.com/api/health` → `{"status":"ok"}`
- [ ] `https://<vercel-app>.vercel.app` → Harvesta login page (v2.1 badge)
- [ ] "Test Login (no backend needed)" → dashboard renders
- [ ] Real signup (email + password) → works + login OK
- [ ] Continue with Google → Google screen → dashboard
- [ ] Field analysis returns live weather + AI recommendation

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Google button missing | `GOOGLE_CLIENT_ID/SECRET` not set on Render, or backend not deployed |
| `redirect_uri_mismatch` from Google | the URI in Google Console ≠ `GOOGLE_REDIRECT_URI` on Render (must match exactly, including https) |
| `access_blocked` (app not verified) | add the Google account as a **test user** on the OAuth consent screen, or Publish the app |
| Frontend shows demo data only | Render backend down / Vercel rewrite points to wrong URL |
| 401 after Google login | JWT_SECRET_KEY changed after token issued — log in again |
