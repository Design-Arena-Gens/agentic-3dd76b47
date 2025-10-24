# AegisCare EHR

A full-stack Electronic Health Record demo built with Next.js, Express, and MongoDB. It showcases secure role-based access for patients, doctors, and administrators, along with appointment scheduling, prescription workflows, and professional hospital-themed dashboards.

## Features

- JWT authentication with patient, doctor, and admin roles
- Responsive dashboards for each role with MUI 5
- Patient self-service: profile management, appointment booking, prescription downloads
- Doctor workstation: schedule view, visit notes, prescription issuing with PDF export
- Admin console: user management, appointment analytics, availability editing
- MongoDB data models with Mongoose and audit timestamps
- Appointment double-booking prevention and status workflow
- Placeholder email notifications hook
- Seed script, OpenAPI spec, Postman collection, ER diagram, and Docker Compose stack

## Tech Stack

- Frontend: Next.js 14 (App Router), React 18, Material UI
- Backend: Express.js exposed via Vercel serverless function wrapper
- Database: MongoDB with Mongoose
- Auth: JSON Web Tokens, bcrypt password hashing
- PDF: pdfkit

## Getting Started

### 1. Environment

Create `.env.local` at the project root:

```env
MONGODB_URI=mongodb://localhost:27017/aegiscare
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=2h
CORS_ORIGIN=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

> `NEXT_PUBLIC_API_BASE_URL` should point at the Express API when running locally.

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Services

In one terminal, start MongoDB (or use Docker compose below). Then launch both web and API servers:

```bash
npm run dev:server  # Express API on http://localhost:5000
npm run dev         # Next.js web app on http://localhost:3000
```

Alternatively, run everything with Docker Compose:

```bash
docker-compose up
```

The compose stack starts MongoDB, the Express API, and the Next.js dev server with hot reload.

### 4. Seed Sample Data

```bash
npm run seed
```

Seed users:

- Admin: `admin@example.com` / `Password123`
- Doctor: `doctor1@example.com` / `Password123`
- Patient: `patient1@example.com` / `Password123`

### 5. Linting

```bash
npm run lint
```

### 6. Production Build

```bash
npm run build
npm run start
```

## Deployment

Vercel deploys both the Next.js frontend and the Express API (via `api/index.ts`). Remember to configure environment variables in the Vercel dashboard:

- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`
- `NEXT_PUBLIC_API_BASE_URL` (set to `https://agentic-3dd76b47.vercel.app/api`)

Deploy command (provided in task instructions):

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-3dd76b47
```

## Documentation

- ER Diagram: `docs/er-diagram.md`
- OpenAPI spec: `docs/openapi.json`
- Postman collection: `docs/postman-collection.json`
- Sample data: `docs/sample-data.json`

## Project Structure

```
app/                     # Next.js app router pages
components/              # Reusable UI components
hooks/                   # Auth provider and hooks
lib/                     # Client helpers
server/                  # Express app, models, controllers, routes
scripts/                 # Seed script
api/                     # Vercel serverless entry for Express
docs/                    # API docs, ER diagram, samples
```

## API Highlights

- `POST /api/auth/signup` — patient/doctor signup
- `POST /api/auth/login` — login for all roles
- `GET /api/users/me` — profile
- `PUT /api/users/me` — update profile
- `GET /api/users/doctors` — list doctors (auth required)
- `POST /api/appointments` — patient books appointment
- `GET /api/appointments/doctor` — doctor schedule
- `PATCH /api/appointments/:id` — update status (doctor/admin)
- `GET /api/appointments/admin` — admin view
- `GET /api/appointments/analytics/daily` — admin metrics
- `POST /api/prescriptions` — doctor issues prescription
- `GET /api/prescriptions/patient` — patient history
- `GET /api/prescriptions/:id/download` — PDF export

Full schema and request/response examples are available in the OpenAPI specification and Postman collection.

## Scripts

- `npm run dev` – Next.js dev server
- `npm run dev:server` – Express API via ts-node-dev
- `npm run build` / `npm run start` – Production build & serve
- `npm run seed` – Populate MongoDB with demo data
- `npm run lint` – ESLint with Prettier rules

## License

MIT
