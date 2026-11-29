# BookCars – Free Render / Railway deployment

**Goal:** custom domain nahi, SSL certificate files nahi. Render/Railway ke free URLs par chalana hai. TLS platform terminate karta hai; backend sirf HTTP listen karta hai. MongoDB Atlas connection retain hai.

---

## 1. Maine ab kya kar diya hai

| Item | Status |
|---|---|
| `PORT` handling | Backend ab platform ke `PORT` env par listen karta hai (`BC_PORT` sirf local fallback). |
| SSL certificate code | `BC_PRIVATE_KEY`, `BC_CERTIFICATE` aur HTTPS server code hata diya. `BC_HTTPS` ab sirf "public URL https hai" flag hai (secure cookies + email links). |
| MongoDB | `mongodb+srv://` URI se direct connection. Cert file options hata diye. |
| Cookies | `sameSite=none` + `secure=true` jab public URL HTTPS ho (cross-host frontend/backend ke liye zaroori). `domain` empty = host-only cookie. |
| Health check | `GET /health` endpoint add kiya (Render health check ke liye). |
| SPA routes | `frontend/public/_redirects` aur `admin/public/_redirects` add kiye (React Router refresh par 404 na aaye). |
| Secrets | Naye random secrets generate karke local `.env` files me likhe hain: `backend/.env` (`BC_JWT_SECRET`, `BC_COOKIE_SECRET`, `BC_ADMIN_PASSWORD`). Ye files gitignore me hain — commit mat karna. |
| Docker compose | `8443:443` SSL port mapping hata diya. |
| Redis fallback | Redis configure na hone par rate limiting automatically disable ho jati hai (requests hang/fail nahi hote). |
| Admin env fix | `VITE_BC_CURRENCY=\$` kar diya (Vite build tabhi chaltta hai). |

Generated credentials yahan hain (chat me print nahi kiye):
- `backend/.env` → `BC_JWT_SECRET`, `BC_COOKIE_SECRET`, `BC_ADMIN_PASSWORD`
- Admin login (pehli deploy ke baad): email `admin@example.com`, password `backend/.env` me `BC_ADMIN_PASSWORD` ki value. Login ke baad password badal lena.

### ✅ Verification (local, tumhare Atlas DB par)

| Check | Result |
|---|---|
| MongoDB connection | `bookcars` DB connected, collections maujood |
| Mock data | 3 users, 1 country, 1 location, 3 cars, 4 bookings, 8 notifications |
| Seed manifest | `BookCarsDevSeed` present (duplicate seed se bachata hai) |
| Backend build | Pass |
| Admin production build | Pass (`admin/build`) |
| Frontend production build | Pass (`frontend/build`) |
| Login API | customer / admin / supplier — teeno `HTTP 200` |
| Health check | `GET /health` → `200 { "status": "ok" }` |

Mock login:
| Role | Email | Password |
|---|---|---|
| Customer | `dev-seed-customer@bookcars.ma` | `backend/.env` me `SEED_DEV_PASSWORD` |
| Supplier | `dev-seed-supplier@bookcars.ma` | `backend/.env` me `SEED_DEV_PASSWORD` |
| Admin | `admin@example.com` | `backend/.env` me `BC_ADMIN_PASSWORD` |

---

## 2. Tumhe kya kya chahiye (mere se)

### 🔴 Zaroori (bina iske app start nahi hoga)

| # | Kya chahiye | Kahan se milega / kya karna hai |
|---|---|---|
| 1 | **MongoDB Atlas connection string** | ✅ Ho gaya. `backend/.env` me `quellify_01` user ke saath `bookcars` DB URI set hai aur local se connect verify ho gaya. Render par bhi yahi URI env var ke taur par daalo. Network Access me `0.0.0.0/0` allowed hona chahiye. |
| 2 | **SMTP credentials** | Login ke liye zaroori nahi, par signup verification / contact / booking emails ke liye chahiye. Free option: SendGrid (100 emails/day) ya Gmail App Password. `BC_SMTP_HOST`, `BC_SMTP_PORT`, `BC_SMTP_USER`, `BC_SMTP_PASS`, `BC_SMTP_FROM`, `BC_CONTACT_EMAIL` daalo. |
| 3 | **GitHub repo** | Code ko `https://github.com/dhruv639508/bookcars` par push karo (Render yahin se deploy karega). `.env` files gitignore ki wajah se upload nahi honge — secrets Render dashboard me daalne honge. |
| 4 | **Render account** | Free account bana lo aur 3 services bana lo (neeche steps). Service names same rakho to URLs pehle se set hain. |

> ✅ **Update:** Tumhare Atlas user `quellify_01` ka password set hai aur DB connect + mock seed dono verify ho gaye. Cluster ke 3 shards network se reachable hain. Render par bhi yahi URI use karo.

### 🟡 Recommended

| Kya | Kyun |
|---|---|
| **Redis URL** (Upstash free) | Rate limiting ke liye. Abhi placeholder hai aur code automatically skip kar deta hai — app chalega. Real URL daalne par rate limiting activate ho jayegi: `rediss://default:PASSWORD@HOST:6379`. |
| **Service URLs confirm** | Maine default maane hain: `https://bookcars-api.onrender.com`, `https://bookcars.onrender.com`, `https://bookcars-admin.onrender.com`. Agar tumhe alag names mile to batao — main env files update kar dunga. |

### ⚪ Optional (abhi empty chalega)

Stripe / PayPal keys, Google / Facebook / Apple OAuth IDs, reCAPTCHA site+secret keys, Sentry DSN, IPInfo token, Expo token, Google Analytics ID. Inke bina app chalega, sirf ye features disabled rahenge.

> Agar tum ye sab values mujhe de do (ya `.env` files me khud fill kar do), to main final env files + deploy commands ready kar ke de dunga.

---

## 3. Render par exact steps

### A. Backend (Web Service)

| Setting | Value |
|---|---|
| Name | `bookcars-api` |
| Runtime | Node |
| Root Directory | `backend` |
| Build Command | `npm install && npm run build` |
| Start Command | `node dist/src/setup/setup.js && node --import ./dist/src/monitoring/instrument.js dist/src` |
| Health Check Path | `/health` |
| Env Vars | `backend/.env` ki saari values dashboard me paste karo |
| Plan | Free |

> `setup.js` har restart par admin user create karta hai (agar pehle se hai to kuch nahi karta) — isliye start command me rakha hai.

### B. Admin (Static Site)

| Setting | Value |
|---|---|
| Name | `bookcars-admin` |
| Root Directory | `admin` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `build` |
| Env Vars | `admin/.env` ki values (build se pehle set honi chahiye — Vite inhe bundle me bake karta hai) |

### C. Frontend (Static Site)

| Setting | Value |
|---|---|
| Name | `bookcars` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `build` |
| Env Vars | `frontend/.env` ki values |

**Deploy order:** pehle backend deploy karo → uska URL mile → phir admin/frontend ke `VITE_BC_API_HOST` aur CDN URLs us URL se replace karke deploy karo. (Default maine `https://bookcars-api.onrender.com` rakha hai.)

---

## 4. Railway alternative

Agar Railway chuno to 3 services bana kar har ek ka Root Directory `backend`, `admin`, `frontend` rakho. Backend ke liye `PORT` Railway automatically deta hai (code usi ko use karega). `.env.docker` files bhi ready hain. Railway ka free trial credit-limited hai — isliye Render zyada suitable hai.

---

## 5. Free tier limitations (dhyan rakhna)

- **Cold start:** Render free web service ~15 min idle ke baad sleep karta hai; pehla request thoda slow.
- **Ephemeral disk:** `/var/www/cdn` me uploaded images restart par delete ho sakti hain. Production ke liye S3/Cloudinary chahiye (abhi code local filesystem use karta hai).
- **SMTP limits:** SendGrid free ~100 emails/day.
- **Redis:** free Upstash use karo, warna rate-limiter errors aa sakte hain.
- Custom domain / apna SSL certificate abhi intentionally nahi hai — platform ka `*.onrender.com` HTTPS use hoga.
