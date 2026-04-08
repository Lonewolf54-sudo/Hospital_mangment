# Hospital Management System Backend

Production-ready backend for a Hospital Management System built with Node.js, Express.js, Sequelize, JWT authentication, and SQL.

## Features

- JWT-based authentication with patient, doctor, and admin roles
- Patient registration and login
- Doctor and admin login
- Hospital, doctor, patient, appointment, prescription, and billing management
- Automatic bill generation when an appointment is completed
- SQL schema and SQL seed script included

## Project Structure

- `app.js`
- `server.js`
- `config/`
- `models/`
- `controllers/`
- `routes/`
- `middleware/`
- `database/`
- `seed/`
- `.env.example`

## API Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Patient

- `GET /api/patient/dashboard`
- `POST /api/patient/book-appointment`
- `GET /api/patient/appointments`
- `GET /api/patient/prescriptions`
- `GET /api/patient/bills`

### Doctor

- `GET /api/doctor/appointments`
- `PUT /api/doctor/appointment/:id/status`
- `POST /api/doctor/prescription`

### Admin

- `GET /api/admin/dashboard`
- `GET /api/admin/doctors`
- `GET /api/admin/revenue`
- `GET /api/admin/appointments`

## Run Instructions

1. Copy `.env.example` to `.env` and update database credentials.
2. Install dependencies with `npm install`.
3. Create the database using `database/schema.sql`, or let Sequelize create tables automatically.
4. Seed sample data using `npm run seed`.
5. Start the server with `npm run dev` or `npm start`.

## Default Seed Credentials

- Admin: `admin@hospital.com` / `Password@123`
- Doctor: `alice.brown@hospital.com` / `Password@123`
- Patient: `john.patient@example.com` / `Password@123`
