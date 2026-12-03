# The Green Hub (Greenly)

Premium Grocery & Daily Essentials Platform.

## Run Locally

### Backend (Node.js & Express)

1. Open terminal in the `backend` directory.
2. Create your env file: `cp .env.example .env`, then set `MONGO_URI` and `JWT_SECRET` (see below).
3. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm start
   ```
5. Access the backend API at `http://localhost:5000`.

### Environment variables (`backend/.env`)

| Variable | Needed | Notes |
| --- | --- | --- |
| `MONGO_URI` | Yes for real use | MongoDB Atlas or local URI. If unset, local dev uses a temporary in-memory DB and all data is lost on restart. |
| `JWT_SECRET` | Yes in production | Long random string. If unset locally, a random one is generated per run (logins reset on restart). The server refuses to start auth in production without it. |
| `JWT_EXPIRE` | No | Default `30d`. |
| `CORS_ORIGIN` | No | Default `*`. Set to your site URL in production. |
| `PORT` | No | Default `5000`. |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### MongoDB Atlas setup

1. Create a free cluster at https://cloud.mongodb.com and a database user.
2. Under Network Access, allow your IP (for Vercel, allow `0.0.0.0/0`).
3. Copy the connection string into `MONGO_URI`.
4. Run `npm run seed` once in `backend/` to load categories and products (the server also auto-seeds an empty DB on start).

### Deploy on Vercel

In Project Settings > Environment Variables add `MONGO_URI`, `JWT_SECRET` and (optionally) `CORS_ORIGIN`, then redeploy. Without `MONGO_URI`, Vercel runs on a non-persistent fallback and data will not be saved.

### Mobile Application (Android)

1. Open Android Studio.
2. Select **Open** and choose this project directory.
3. Allow Android Studio to sync and import the project.
4. Run the app on an emulator or physical device.

