# Hospital Management Frontend

Minimal React frontend for testing the Hospital Management backend.

## Run

1. Start the backend on `http://localhost:5000`
2. Open a terminal in this folder
3. Run `npm install`
4. Run `npm run dev`
5. Open the Vite URL shown in the terminal

This frontend now uses Tailwind CSS, so the `npm install` step is required before the styles will compile.

## What It Covers

- `POST /auth/register`
- `POST /auth/login`
- `GET /patient/dashboard`
- `POST /patient/book-appointment`
- `GET /patient/appointments`
- `GET /patient/prescriptions`
- `GET /patient/bills`
- `GET /doctor/appointments`
- `PUT /doctor/appointment/:id/status`
- `POST /doctor/prescription`
- `GET /admin/dashboard`
- `GET /admin/doctors`
- `GET /admin/patients`
- `GET /admin/revenue`
- `GET /admin/appointments`
