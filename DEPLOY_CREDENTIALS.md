# BookCars – Deployment Credentials Checklist

> ℹ️ **Free Render/Railway deployment ke liye pehle `RENDER_DEPLOY.md` padho.** SSL certificate files, custom domain aur `BC_PRIVATE_KEY` / `BC_CERTIFICATE` / `BC_DB_SSL_CERT` / `BC_DB_SSL_CA` ab use nahi hote — platform TLS handle karta hai. Neeche wali list general reference hai.

Ye file project ke saare `.env` variables aur un credentials ki **puri list** hai jo tumhe apne values se badalni hain.

> ⚠️ **Important:** Real credentials sirf apne local/server par rakho. `.env` files already `.gitignore` me hain — unhe GitHub par kabhi commit mat karna. `VITE_...` aur mobile `.env` values browser/app me public hoti hain, unme **secret** mat daalna.

---

## 0. Pehle ye files bana lo

```powershell
# Docker deployment ke liye (Dockerfiles inhe .env ke tarah use karte hain)
Copy-Item backend\.env.docker.example  backend\.env.docker
Copy-Item admin\.env.docker.example    admin\.env.docker
Copy-Item frontend\.env.docker.example frontend\.env.docker

# Local (non-docker) development ke liye
Copy-Item backend\.env.example  backend\.env
Copy-Item admin\.env.example    admin\.env
Copy-Item frontend\.env.example frontend\.env
Copy-Item mobile\.env.example   mobile\.env
```

---

## 1. 🔴 SIRF YE credentials tumhe daalne hain (quick list)

| # | File | Variable | Kya daalna hai / Kahan se milega |
|---|------|----------|-----------------------------------|
| 1 | `backend/.env.docker` | `BC_DB_URI` | MongoDB connection string (Atlas URI ya apna Mongo). Format: `mongodb://USER:PASSWORD@HOST:27017/bookcars?authSource=admin&appName=bookcars&replicaSet=rs0`. Password URL-encoded hona chahiye. |
| 2 | `docker-compose.yml` | `MONGO_INITDB_ROOT_USERNAME`, `MONGO_INITDB_ROOT_PASSWORD` | Mongo root user/pass. Default `admin`/`admin` hai — **badlo**. (Atlas use kar rahe ho to ye ignore ho sakte hain.) |
| 3 | `docker-compose.yml` | `ME_CONFIG_MONGODB_URL`, `ME_CONFIG_BASICAUTH_USERNAME`, `ME_CONFIG_BASICAUTH_PASSWORD` | mongo-express login. Default `admin`/`admin` hai — **badlo**. |
| 4 | `backend/.env.docker` | `BC_COOKIE_SECRET` | Random secret, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| 5 | `backend/.env.docker` | `BC_JWT_SECRET` | Upar wale command se naya random secret. ⚠️ Production me default `JWT_SECRET` mat chhodna. |
| 6 | `backend/.env.docker` | `BC_AUTH_COOKIE_DOMAIN`, `BC_ADMIN_HOST`, `BC_FRONTEND_HOST` | Free platform URLs, e.g. empty, `https://bookcars-admin.onrender.com/`, `https://bookcars.onrender.com/` (custom domain nahi) |
| 7 | `backend/.env.docker` | `BC_GOOGLE_CLIENT_ID`, `BC_FACEBOOK_APP_ID`, `BC_FACEBOOK_APP_SECRET`, `BC_APPLE_CLIENT_ID_WEB`, `BC_APPLE_CLIENT_ID_MOBILE` | Google Cloud Console / Facebook Developers / Apple Developer se OAuth credentials |
| 8 | `backend/.env.docker` | `BC_SMTP_HOST`, `BC_SMTP_PORT`, `BC_SMTP_USER`, `BC_SMTP_PASS`, `BC_SMTP_FROM`, `BC_CONTACT_EMAIL` | SendGrid / Gmail / apne SMTP provider ke details |
| 9 | `backend/.env.docker` | `BC_STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys (`sk_live_...`) |
| 10 | `backend/.env.docker` | `BC_PAYPAL_CLIENT_ID`, `BC_PAYPAL_CLIENT_SECRET` | PayPal Developer Dashboard. Production me `BC_PAYPAL_SANDBOX=false` karo. |
| 11 | `backend/.env.docker` | `BC_RECAPTCHA_SECRET` | Google reCAPTCHA v3 **secret** key (production me required) |
| 12 | `admin/.env.docker` + `frontend/.env.docker` | `VITE_BC_RECAPTCHA_SITE_KEY` | Google reCAPTCHA v3 **site** key (public) |
| 13 | `frontend/.env.docker` | `VITE_BC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_live_...`) |
| 14 | `frontend/.env.docker` | `VITE_BC_PAYPAL_CLIENT_ID` | PayPal client id (public) |
| 15 | `frontend/.env.docker` | `VITE_BC_FB_APP_ID`, `VITE_BC_APPLE_ID`, `VITE_BC_GG_APP_ID` | Social login ke public app IDs |
| 16 | `backend/.env.docker` | `BC_EXPO_ACCESS_TOKEN` | Expo push notifications (agar mobile notifications chahiye) |
| 17 | `backend/.env.docker` | `BC_IPINFO_API_KEY` | ipinfo.io token (1000 requests/day se zyada ke liye) |
| 18 | `backend/.env.docker` | `BC_SENTRY_DSN_BACKEND`, `BC_ENABLE_SENTRY=true` | Sentry project DSN (error monitoring) |
| 19 | `backend/.env.docker` | `BC_ADMIN_PASSWORD` | Generated password `backend/.env` me hai. Pehle login ke baad badal lo. SSL certificate files ab nahi chahiye — TLS platform karta hai. |
| 20 | `frontend/.env.docker` | `VITE_BC_GOOGLE_ANALYTICS_ID` | GA4 measurement ID (`G-...`), agar analytics on karna hai |
| 21 | `mobile/.env` | `BC_API_HOST`, CDN URLs, `BC_STRIPE_PUBLISHABLE_KEY`, `BC_STRIPE_MERCHANT_IDENTIFIER`, `BC_GOOGLE_WEB_CLIENT_ID` | App ke liye public URLs/keys |

---

## 2. `backend/.env.docker` – puri list

### General / server
| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Production me `production` hi rakho |
| `BC_PORT` | `4002` | Backend port |
| `BC_HTTPS` | `false` | Public URL HTTPS ho to `true` (sirf secure cookies + links ke liye; certificate files nahi) |

### MongoDB
| Variable | Example | Notes |
|---|---|---|
| `BC_DB_URI` | `mongodb://admin:admin@mongo:27017/bookcars?authSource=admin&appName=bookcars&replicaSet=rs0` | 🔴 credentials badlo. Transactions ke liye `replicaSet=rs0` zaroori hai. Standalone Mongo ho to ye hata do. |
| `BC_DB_SSL` | `false` | `mongodb+srv://` Atlas connections me TLS automatic hai |
| `BC_DB_DEBUG` | `false` | Debug logging |

### Redis / rate limit
| Variable | Example | Notes |
|---|---|---|
| `BC_REDIS_URL` | `redis://redis:6379` | Local: `redis://127.0.0.1:6379` |
| `BC_RATE_LIMIT_CAPACITY` | `10` | Per-IP token bucket |
| `BC_RATE_LIMIT_REFILL_RATE_MS` | `2000` | Refill rate |

### Auth / OAuth
| Variable | Example | Notes |
|---|---|---|
| `BC_COOKIE_SECRET` | `COOKIE_SECRET` | 🔴 random secret |
| `BC_AUTH_COOKIE_DOMAIN` | _(empty)_ | Free platform par empty rakho (host-only cookie) |
| `BC_ADMIN_HOST` | `http://localhost:3001/` | 🔴 admin URL ( trailing `/` zaroori ) |
| `BC_FRONTEND_HOST` | `http://localhost:8080/` | 🔴 frontend URL ( trailing `/` zaroori ) |
| `BC_JWT_SECRET` | `JWT_SECRET` | 🔴 random secret |
| `BC_JWT_EXPIRE_AT` | `86400` | seconds |
| `BC_TOKEN_EXPIRE_AT` | `86400` | seconds |
| `BC_APPLE_CLIENT_ID_WEB` | `APPLE_CLIENT_ID_WEB` | 🔴 Apple web service ID |
| `BC_APPLE_CLIENT_ID_MOBILE` | `APPLE_CLIENT_ID_MOBILE` | 🔴 Apple mobile client ID |
| `BC_GOOGLE_CLIENT_ID` | `GOOGLE_CLIENT_ID` | 🔴 Google OAuth client ID |
| `BC_GOOGLE_MOBILE_CLIENT_ID` | `GOOGLE_MOBILE_CLIENT_ID` | 🔴 iOS/Android client ID (sirf non-docker example me hai) |
| `BC_FACEBOOK_APP_ID` | `FACEBOOK_APP_ID` | 🔴 Facebook app ID |
| `BC_FACEBOOK_APP_SECRET` | `FACEBOOK_APP_SECRET` | 🔴 Facebook app secret |

### Email (SMTP), currency, business
| Variable | Example | Notes |
|---|---|---|
| `BC_BASE_CURRENCY` | `USD` | Base currency |
| `BC_SMTP_HOST` | `smtp.sendgrid.net` | 🔴 |
| `BC_SMTP_PORT` | `587` | 🔴 |
| `BC_SMTP_USER` | `apikey` | 🔴 |
| `BC_SMTP_PASS` | `PASSWORD` | 🔴 |
| `BC_SMTP_FROM` | `no-reply@bookcars.ma` | 🔴 apna from-email |
| `BC_CONTACT_EMAIL` | `info@bookcars.ma` | 🔴 contact/newsletter destination |
| `BC_AUTO_VERIFY_ON_SIGNUP` | `false` | Email verification on/off |
| `BC_DEFAULT_LANGUAGE` | `en` | Default language |
| `BC_MINIMUM_AGE` | `21` | Business rule |
| `BC_ADMIN_EMAIL` | `admin@bookcars.ma` | Super admin email |
| `BC_ADMIN_PASSWORD` | `CHANGE_ME` | Generated password `backend/.env` me (setup script isi se admin banata hai) |

### File storage (CDN paths)
| Variable | Example |
|---|---|
| `BC_CDN_ROOT` | `/var/www/cdn` |
| `BC_CDN_USERS` | `/var/www/cdn/bookcars/users` |
| `BC_CDN_TEMP_USERS` | `/var/www/cdn/bookcars/temp/users` |
| `BC_CDN_CARS` | `/var/www/cdn/bookcars/cars` |
| `BC_CDN_TEMP_CARS` | `/var/www/cdn/bookcars/temp/cars` |
| `BC_CDN_LOCATIONS` | `/var/www/cdn/bookcars/locations` |
| `BC_CDN_TEMP_LOCATIONS` | `/var/www/cdn/bookcars/temp/locations` |
| `BC_CDN_CONTRACTS` | `/var/www/cdn/bookcars/contracts` |
| `BC_CDN_TEMP_CONTRACTS` | `/var/www/cdn/bookcars/temp/contracts` |
| `BC_CDN_LICENSES` | `/var/www/cdn/bookcars/licenses` |
| `BC_CDN_TEMP_LICENSES` | `/var/www/cdn/bookcars/temp/licenses` |

### Payments
| Variable | Example | Notes |
|---|---|---|
| `BC_EXPO_ACCESS_TOKEN` | `EXPO_ACCESS_TOKEN` | 🔴 push notifications |
| `BC_STRIPE_SECRET_KEY` | `STRIPE_SECRET_KEY` | 🔴 `sk_live_...` |
| `BC_STRIPE_SESSION_EXPIRE_AT` | `82800` | seconds |
| `BC_PAYPAL_SANDBOX` | `true` | 🔴 production me `false` |
| `BC_PAYPAL_CLIENT_ID` | `PAYPAL_CLIENT_ID` | 🔴 |
| `BC_PAYPAL_CLIENT_SECRET` | `PAYPAL_CLIENT_SECRET` | 🔴 |

### Security / monitoring / misc
| Variable | Example | Notes |
|---|---|---|
| `BC_RECAPTCHA_SECRET` | _(empty)_ | 🔴 production me required; dev me empty = disabled |
| `BC_RECAPTCHA_MIN_SCORE` | `0.5` | reCAPTCHA v3 threshold |
| `BC_WEBSITE_NAME` | `BookCars` | 🔴 apni brand name (optional) |
| `BC_TIMEZONE` | `UTC` | Email date conversion ke liye |
| `BC_IPINFO_API_KEY` | `IPINFO_API_KEY` | 🔴 geo lookup |
| `BC_IPINFO_DEFAULT_COUNTRY` | `US` | fallback country |
| `BC_BATCH_SIZE` | `1000` | cleanup job batch size |
| `BC_ENABLE_SENTRY` | `false` | 🔴 monitoring chahiye to `true` |
| `BC_SENTRY_DSN_BACKEND` | `https://your_dsn@o0.ingest.sentry.io/your_project_id` | 🔴 |
| `BC_SENTRY_TRACES_SAMPLE_RATE` | `1.0` | `0`–`1.0` |
| `BC_CI` | _(example me nahi hai)_ | Optional, default `false`. CI environment ke liye. |

---

## 3. `docker-compose.yml` – hard-coded credentials 🔴

Ye values directly file me likhi hain, `.env` me nahi:

```yaml
mongo:
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin   # ← badlo
    MONGO_INITDB_ROOT_PASSWORD: admin   # ← badlo
mongo-express:
  environment:
    ME_CONFIG_MONGODB_URL: mongodb://admin:admin@mongo:27017/   # ← username/password badlo
    ME_CONFIG_BASICAUTH_USERNAME: admin  # ← badlo
    ME_CONFIG_BASICAUTH_PASSWORD: admin  # ← badlo
```

Agar inhe badlo to `backend/.env.docker` me `BC_DB_URI` bhi matching user/pass se update karna hoga.

---

## 4. `admin/.env.docker` – puri list

| Variable | Example | Notes |
|---|---|---|
| `VITE_NODE_ENV` | `production` | |
| `VITE_BC_API_HOST` | `http://localhost:4002` | 🔴 apna backend URL |
| `VITE_BC_DEFAULT_LANGUAGE` | `en` | |
| `VITE_BC_PAGE_SIZE` | `30` | |
| `VITE_BC_CARS_PAGE_SIZE` | `15` | |
| `VITE_BC_BOOKINGS_PAGE_SIZE` | `20` | |
| `VITE_BC_CDN_USERS` … `VITE_BC_CDN_TEMP_LICENSES` | `http://localhost:4002/cdn/bookcars/...` | 🔴 apne CDN/backend URLs (10 variables: USERS, TEMP_USERS, CARS, TEMP_CARS, LOCATIONS, TEMP_LOCATIONS, CONTRACTS, TEMP_CONTRACTS, LICENSES, TEMP_LICENSES) |
| `VITE_BC_SUPPLIER_IMAGE_WIDTH` / `HEIGHT` | `60` / `30` | |
| `VITE_BC_CAR_IMAGE_WIDTH` / `HEIGHT` | `300` / `200` | |
| `VITE_BC_MINIMUM_AGE` | `21` | Backend se match hona chahiye |
| `VITE_BC_PAGINATION_MODE` | `classic` | `classic` ya `infinite_scroll` |
| `VITE_BC_CURRENCY` | `$` | Display symbol |
| `VITE_BC_DEPOSIT_FILTER_VALUE_1/2/3` | `250` / `500` / `750` | |
| `VITE_BC_WEBSITE_NAME` | `BookCars` | 🔴 apni brand |
| `VITE_BC_CONTACT_EMAIL` | `info@bookcars.ma` | 🔴 |
| `VITE_BC_RECAPTCHA_ENABLED` | `false` | Production me `true` karo |
| `VITE_BC_RECAPTCHA_SITE_KEY` | `GOOGLE_RECAPTCHA_SITE_KEY` | 🔴 public site key |
| `VITE_PORT` | `3001` | Sirf local/docker-dev |
| `VITE_HMR_HOST`, `VITE_HMR_PORT`, `VITE_HMR_CLIENT_PORT` | `localhost` / `3001` | Sirf docker-dev |

---

## 5. `frontend/.env.docker` – puri list

| Variable | Example | Notes |
|---|---|---|
| `VITE_NODE_ENV` | `production` | |
| `VITE_BC_API_HOST` | `http://localhost:4002` | 🔴 apna backend URL |
| `VITE_BC_RECAPTCHA_ENABLED` | `false` | Production me `true` |
| `VITE_BC_RECAPTCHA_SITE_KEY` | `GOOGLE_RECAPTCHA_SITE_KEY` | 🔴 |
| `VITE_BC_DEFAULT_LANGUAGE` | `en` | |
| `VITE_BC_BASE_CURRENCY` | `USD` | |
| `VITE_BC_PAGE_SIZE` | `30` | |
| `VITE_BC_CARS_PAGE_SIZE` | `15` | |
| `VITE_BC_BOOKINGS_PAGE_SIZE` | `20` | |
| `VITE_BC_BOOKINGS_MOBILE_PAGE_SIZE` | `10` | |
| `VITE_BC_CDN_USERS`, `VITE_BC_CDN_CARS`, `VITE_BC_CDN_LOCATIONS`, `VITE_BC_CDN_LICENSES`, `VITE_BC_CDN_TEMP_LICENSES` | `http://localhost:4002/cdn/bookcars/...` | 🔴 apne URLs |
| `VITE_BC_SUPPLIER_IMAGE_WIDTH` / `HEIGHT` | `60` / `30` | |
| `VITE_BC_CAR_IMAGE_WIDTH` / `HEIGHT` | `300` / `200` | |
| `VITE_BC_MINIMUM_AGE` | `21` | |
| `VITE_BC_PAGINATION_MODE` | `classic` | |
| `VITE_BC_PAYMENT_GATEWAY` | `Stripe` | `Stripe` ya `PayPal` |
| `VITE_BC_STRIPE_PUBLISHABLE_KEY` | `STRIPE_PUBLISHABLE_KEY` | 🔴 `pk_live_...` |
| `VITE_BC_PAYPAL_CLIENT_ID` | `PAYPAL_CLIENT_ID` | 🔴 |
| `VITE_BC_PAYPAL_DEBUG` | `false` | Sirf dev example me |
| `VITE_BC_SET_LANGUAGE_FROM_IP` | `false` | IP se language detect |
| `VITE_BC_GOOGLE_ANALYTICS_ENABLED` | `false` | |
| `VITE_BC_GOOGLE_ANALYTICS_ID` | `G-XXXXXXXXXX` | 🔴 GA4 ID |
| `VITE_BC_CONTACT_EMAIL` | `info@bookcars.ma` | 🔴 |
| `VITE_BC_DEPOSIT_FILTER_VALUE_1/2/3` | `250` / `500` / `750` | |
| `VITE_BC_FB_APP_ID` | `XXXXXXXXXX` | 🔴 public |
| `VITE_BC_APPLE_ID` | `XXXXXXXXXX` | 🔴 public |
| `VITE_BC_GG_APP_ID` | `XXXXXXXXXX` | 🔴 public |
| `VITE_BC_MIN_LOCATIONS` | `4` | |
| `VITE_BC_WEBSITE_NAME` | `BookCars` | 🔴 |
| `VITE_BC_HIDE_SUPPLIERS` | `false` | |
| `VITE_BC_MIN_PICK_UP_HOURS` | `1` | Docker example me |
| `VITE_BC_MIN_RENTAL_HOURS` | `1` | Docker example me |
| `VITE_BC_MAP_LATITUDE` / `LONGITUDE` / `ZOOM` | `34.02...` / `1.65...` / `5` | Default map center |
| `VITE_PORT`, `VITE_HMR_HOST`, `VITE_HMR_PORT`, `VITE_HMR_CLIENT_PORT` | `8080` | Sirf docker-dev |

---

## 6. `mobile/.env` – puri list

| Variable | Example | Notes |
|---|---|---|
| `BC_API_HOST` | `https://bookcars.ma:4002` | 🔴 apna API host |
| `BC_DEFAULT_LANGUAGE` | `en` | |
| `BC_PAGE_SIZE` | `20` | |
| `BC_CARS_PAGE_SIZE` | `8` | |
| `BC_BOOKINGS_PAGE_SIZE` | `8` | |
| `BC_CDN_USERS` | `https://bookcars.ma:4002/cdn/bookcars/users` | 🔴 |
| `BC_CDN_CARS` | `https://bookcars.ma:4002/cdn/bookcars/cars` | 🔴 |
| `BC_CDN_LICENSES` | `http://bookcars.ma:4002/cdn/bookcars/licenses` | 🔴 |
| `BC_CDN_TEMP_LICENSES` | `http://bookcars.ma:4002/cdn/bookcars/temp/licenses` | 🔴 |
| `BC_SUPPLIER_IMAGE_WIDTH` / `HEIGHT` | `60` / `30` | |
| `BC_CAR_IMAGE_WIDTH` / `HEIGHT` | `300` / `200` | |
| `BC_MINIMUM_AGE` | `21` | |
| `BC_STRIPE_PUBLISHABLE_KEY` | `STRIPE_PUBLISHABLE_KEY` | 🔴 public key |
| `BC_STRIPE_MERCHANT_IDENTIFIER` | `MERCHANT_IDENTIFIER` | 🔴 Apple Pay ke liye |
| `BC_STRIPE_COUNTRY_CODE` | `US` | |
| `BC_BASE_CURRENCY` | `USD` | |
| `BC_DEPOSIT_FILTER_VALUE_1/2/3` | `250` / `500` / `750` | |
| `BC_WEBSITE_NAME` | `BookCars` | 🔴 |
| `BC_GOOGLE_WEB_CLIENT_ID` | `GOOGLE_WEB_CLIENT_ID` | 🔴 Google sign-in |

---

## 7. Secret generate karne ka tarika

```powershell
# JWT / cookie secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- **MongoDB Atlas**: cluster → Database Access → user/pass → "Connect" → connection string copy karein.
- **Stripe**: https://dashboard.stripe.com/apikeys
- **PayPal**: https://developer.paypal.com/dashboard/applications
- **Google OAuth / reCAPTCHA**: https://console.cloud.google.com/
- **Facebook**: https://developers.facebook.com/apps/
- **Apple**: https://developer.apple.com/account/resources/identifiers/list
- **Sentry**: https://sentry.io/ → project → DSN
- **ipinfo**: https://ipinfo.io/account/token
- **Expo**: https://expo.dev/accounts/[account]/settings/access-tokens

> 📌 **License note:** MIT license ke under original copyright notice (`LICENSE` file) ko hataana/badalna legal requirement ke khilaf hai. Isliye `LICENSE` file ko as-is rakha gaya hai. Branding/readme me apna naam use karna theek hai.
