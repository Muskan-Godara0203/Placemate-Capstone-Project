# PlaceMate: Campus Placement Tracker

MERN app. Officers post drives, students see (and can apply to) only the drives they are eligible for, and every "not eligible" shows the exact reason.

## Run it

Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. API
cd server
cp .env.example .env        # edit secrets / MONGO_URI
npm install
npm run seed                # sample users, drives, applications
npm run dev                 # http://localhost:5000

# 2. Web app (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Demo logins (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@placemate.dev | Admin@123 |
| Placement officer | officer@placemate.dev | Officer@123 |
| Student | student1@placemate.dev ... student20@placemate.dev | Student@123 |

## API overview

| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /login, /refresh, /logout | public |
| GET | /api/auth/me | any |
| GET, PUT | /api/profile | student |
| GET | /api/drives | any (students get eligibility + reasons) |
| POST, PUT, DELETE | /api/drives, /api/drives/:id | officer, admin |
| GET | /api/drives/:id/applicants (?status=, ?format=csv) | officer, admin |
| GET | /api/drives/:id/not-applied | officer, admin |
| POST | /api/drives/:id/remind | officer, admin |
| POST | /api/applications/:driveId/apply | student |
| GET | /api/applications/mine | student |
| PATCH | /api/applications/:id/status, /bulk-status | officer, admin |
| GET | /api/stats/overview | officer, admin |
| GET, PATCH | /api/notifications, /read-all, /:id/read | any |
| GET, PATCH | /api/admin/users, /:id | admin |

## Deployment notes

- API on Render/Railway: set NODE_ENV=production, MONGO_URI (Atlas), both JWT secrets, CLIENT_URL (your Vercel URL).
- Client on Vercel: set VITE_API_URL to `https://<your-api>/api`.
- Refresh cookie uses SameSite=None; Secure in production, so both sites must be on HTTPS.
