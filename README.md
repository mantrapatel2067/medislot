# MediSlot Clinic Appointment Booking System

A full-stack clinic appointment booking platform built with React (Vite), Express.js, and MongoDB (Mongoose).

## Folder Structure

- `/backend` — Express REST API, Mongoose models, JWT auth middleware, `node-cache`, and `EventEmitter` reminder listener
- `/frontend` — React + Vite SPA with `AuthContext`, protected routes, `AppointmentCard`, and lazy-loaded `DoctorPanel`

## MongoDB Setup

1. Ensure MongoDB Server is running locally on port `27017` (or use a MongoDB Atlas connection string).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_jwt_secret_here
   ```
3. Seed sample doctors (including 1 unavailable doctor) and a sample doctor login account:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   Seeded doctor credentials: `doctor@medislot.com` / `Doctor@123`.

## Backend Run Instructions

```bash
cd backend
npm install
npm start
# or: node server.js
```

The API listens on `http://localhost:5000/api/v1`.

## Frontend Run Instructions

1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Task 2: Bundle Size Comparison (Lazy Loading `DoctorPanel`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Before lazy loading (eager import) | 176.19 kB (gzip: 57.13 kB) | — |
| After lazy loading (`React.lazy` + `Suspense`) | 177.26 kB (gzip: 57.66 kB) | 0.32 kB (gzip: 0.25 kB) |

`npm run build` output showing the separate `DoctorPanel` chunk:

```text
vite v6.4.6 building for production...
transforming...
✓ 40 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                        0.42 kB │ gzip:  0.29 kB
dist/assets/index-CWkkNI1M.css         2.70 kB │ gzip:  0.98 kB
dist/assets/DoctorPanel-DogLvtwp.js    0.32 kB │ gzip:  0.25 kB
dist/assets/index-tdLHnOxy.js        177.26 kB │ gzip: 57.66 kB
✓ built in 951ms
```

> **Note for screenshots (Task 2b & 2c):** Run `cd frontend && npm run build` to screenshot the build chunk output above, and open `http://localhost:5173` (or `npm run preview`) in Chrome DevTools → **Network** tab (throttled to **Slow 3G**) while logging in as `doctor@medislot.com` / `Doctor@123` to screenshot `DoctorPanel-*.js` downloading only upon navigating to `/doctor`.

## Task 3: Richardson Maturity Model

This API reaches **Level 2 (Resources & HTTP Verbs)** of the Richardson Maturity Model.
Each entity (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth`) is exposed as a distinct resource URI manipulated via standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without implementing Level 3 HATEOAS hypermedia links.

## Task 4: Database Error Mapping Evidence

Mongoose errors are mapped to structured JSON in `backend/middleware/errorHandler.js` without exposing stack traces:

- **`ValidationError` (`400`)** — e.g. registering with an invalid 3-digit `phone`:
  ```json
  {
    "success": false,
    "message": "Phone number must be exactly 10 digits",
    "errors": ["Phone number must be exactly 10 digits"]
  }
  ```
- **Duplicate Key `11000` (`409`)** — e.g. registering with an already-registered `email`:
  ```json
  {
    "success": false,
    "message": "Duplicate value for email."
  }
  ```
- **`CastError` (`400`)** — e.g. `PATCH /api/v1/appointments/not-an-object-id/cancel`:
  ```json
  {
    "success": false,
    "message": "Invalid value for _id."
  }
  ```

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Measurements

| Run | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | --- | --- |
| 1 | 5.49 ms | 1.57 ms |
| 2 | 4.91 ms | 1.45 ms |
| 3 | 3.34 ms | 1.59 ms |
| **Average** | **4.58 ms** | **1.54 ms** |

Serving `GET /api/v1/doctors` from `node-cache` (`HIT`) is roughly 3x faster on average than a `MISS` because it returns the list directly from process memory without querying MongoDB.

## Task 5(c): Event-Driven Reminder Console-Log Evidence

`POST /api/v1/appointments` emits `appointment-booked` and immediately sends the `201` response (`20.13 ms`), while `listeners/reminderListener.js` finishes its 2-second simulated SMS delay asynchronously afterwards:

```text
[REMINDER] start 2026-12-08T08:40:18.403Z - Sending SMS reminder for MS1796719218392544 (Dr. Ananya Mehta, 2026-12-08 11:30)
[POST] [/api/v1/appointments] [201] [20.13 ms]
[REMINDER] done 2026-12-08T08:40:20.417Z - SMS reminder sent for MS1796719218392544
```

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 stateful Express instances breaks `node-cache` consistency because a `PATCH /doctors/:id` invalidation only clears memory on the single instance that received the request, leaving stale data on the other two instances; it also risks duplicate or lost work if an instance restarts mid-execution inside the in-process `EventEmitter`. Additionally, a read-then-write slot-clash check (`findOne` followed by `create`) across two concurrent requests hitting different instances creates a race condition where both see an empty slot and double-book the doctor. To keep the API stateless and safe under horizontal scaling, replace `node-cache` with a shared Redis cache, replace the in-process `EventEmitter` with a durable external message queue (e.g., BullMQ/Redis or RabbitMQ), and enforce slot uniqueness at the database layer using a unique partial compound index (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'`) or MongoDB transactions.
