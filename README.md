# Blush & Bloom: Salon Appointment Booking System

A full-stack salon booking app. Visitors browse services, pick an open time slot and book online. The salon admin signs in to view and manage every appointment.

Built with React (Vite) on the front end and an Express API backed by SQLite (via `sql.js`). No external database or XAMPP needed.

**Live demo:** https://manishyadav2812.github.io/salon-appointment-system/

The live demo runs on built-in sample data in your browser, so no server is needed. Bookings made there are not saved and reset on reload. Try the admin view with `demo` / `demo123`. To run the full app with the real API and database, clone the repo and follow Getting started below.

![Home page](docs/screenshots/01-home.png)

## Features
- Service menu with price and duration, plus a photo gallery page with hover captions
- Booking form with a live time-slot grid. Taken, past and too-late slots are greyed out for the chosen service
- Server-side validation: future dates only, opening hours 9 AM to 7 PM, and no overlapping bookings
- Admin login: the Appointments section is hidden from visitors. The admin can filter by status or date, confirm, complete, cancel or delete bookings
- Responsive layout with a sticky header and a hamburger menu on phones. The appointments table turns into cards on small screens
- Default services are seeded automatically on first start

## Screenshots

| Services | Booking |
| --- | --- |
| ![Services](docs/screenshots/02-services.png) | ![Booking form](docs/screenshots/03-booking.png) |

| Gallery (hover caption) | Admin login |
| --- | --- |
| ![Gallery](docs/screenshots/04-gallery.png) | ![Admin login](docs/screenshots/05-admin-login.png) |

![Appointments (admin only)](docs/screenshots/06-appointments.png)

The screenshots use made-up demo customers.

## Tech stack
| Part | Tools |
| --- | --- |
| Client | React 18, Vite 6, plain CSS, inline SVG icons and illustrations |
| Server | Node.js, Express 4, sql.js (SQLite in WebAssembly), cors |

## Project structure
```
salon-appointment-system/
├── client/                      React frontend
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example             optional VITE_API_URL
│   ├── public/services/         gallery photos
│   └── src/
│       ├── main.jsx             app entry point
│       ├── App.jsx              pages, routing and booking logic
│       ├── App.css              styles
│       ├── api.js               fetch wrapper, attaches the admin token
│       ├── demoApi.js           in-browser sample-data API for the Pages demo
│       ├── components/
│       │   ├── AdminLogin.jsx   admin sign in page
│       │   ├── DemoNote.jsx     demo banner and clone instructions
│       │   ├── Gallery.jsx      photo gallery page
│       │   ├── HeroArt.jsx      hero illustration and badge
│       │   └── Icons.jsx        SVG icons and logo
│       └── utils/format.js      money, date and time helpers
├── server/                      Express API
│   ├── .env.example             optional PORT, DB_PATH, admin login
│   ├── data/                    SQLite file lives here (git-ignored)
│   └── src/
│       ├── index.js             starts the server
│       ├── app.js               Express setup and routing
│       ├── config.js            port, DB path, hours, statuses, admin login
│       ├── auth.js              sessions, login rate limit, admin middleware
│       ├── db.js                database setup, seeding, query helpers
│       └── routes/
│           ├── auth.js          login, logout
│           ├── services.js
│           └── appointments.js
├── docs/screenshots/            images used in this README
├── package.json                 convenience scripts for both apps
└── README.md
```

## Requirements
- Node.js 18 or newer (LTS recommended)

## Getting started

Install dependencies for both apps from the project root:

```bash
npm run install:all
```

Then start each app in its own terminal.

**Backend** (http://localhost:5000):
```bash
npm run dev:server
```
Wait for `API running at http://localhost:5000`. The database is created automatically at `server/data/salon.sqlite`.

**Frontend** (http://localhost:5173):
```bash
npm run dev:client
```

You can also run `npm run dev` inside `server/` or `client/` directly.

## Using the app

**Visitors**
1. Pick a service from the menu, or use the dropdown in the booking form.
2. Enter your name and phone number, choose a date, then tap an open time slot.
3. Click **Confirm booking**.

**Admin**
1. Open **Admin** in the menu, or go to `http://localhost:5173/#/admin`.
2. Sign in. After login, the **Appointments** section and a **Sign out** link appear.
3. Filter by status or date, change a booking's status, or delete it.

## Admin access
The admin credentials are hardcoded for now in `server/src/config.js`. Change them there, or override them without editing code:

```bash
ADMIN_USERNAME=myname ADMIN_PASSWORD=mysecret npm run dev:server
```

The list, status and delete endpoints return `401` without a valid admin token. Sessions last 8 hours and are cleared when the server restarts. Five failed logins from one IP lock that IP out for 15 minutes.

## Configuration
| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | server | `5000` | API port |
| `DB_PATH` | server | `server/data/salon.sqlite` | SQLite file location |
| `ADMIN_USERNAME` | server | see `config.js` | Admin username |
| `ADMIN_PASSWORD` | server | see `config.js` | Admin password |
| `VITE_API_URL` | client | `http://localhost:5000/api` | API base URL |

If you change the server `PORT`, set `VITE_API_URL` in `client/.env` to match.

## API reference
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | Health check |
| GET | `/services` | Public | List services |
| GET | `/appointments/busy` | Public | Date, time and duration of active bookings only (no personal details). Used to grey out taken slots |
| POST | `/appointments` | Public | Create an appointment |
| POST | `/auth/login` | Public | Body: `{ "username", "password" }`. Returns `{ "token" }` |
| POST | `/auth/logout` | Admin | End the session |
| GET | `/auth/me` | Admin | Check that the token is valid |
| GET | `/appointments` | Admin | List appointments. Optional query: `date=YYYY-MM-DD`, `status=Booked\|Confirmed\|Completed\|Cancelled\|All` |
| PATCH | `/appointments/:id/status` | Admin | Update status. Body: `{ "status": "Confirmed" }` |
| DELETE | `/appointments/:id` | Admin | Delete an appointment |

Admin requests send the token as `Authorization: Bearer <token>`.

Example create request:
```json
{
  "customer_name": "Asha",
  "phone": "9876543210",
  "service_id": 1,
  "appointment_date": "2026-12-10",
  "appointment_time": "11:00",
  "notes": "Optional"
}
```
Errors return `{ "error": "message" }` with status 400 (validation), 401 (admin login required), 404 (not found), 409 (overlapping booking) or 429 (too many login attempts).

## Production build
```bash
npm run build
```

To build the GitHub Pages demo (sample data, no API, served from a sub-path), run `npm --prefix client run build:pages` and publish `client/dist` to the `gh-pages` branch. It uses the Vite `demo` mode (`client/.env.demo`) and the in-browser mock API in `client/src/demoApi.js`.
The static client is output to `client/dist`. Serve it with any static host and run the API with `npm --prefix server start`.

## Troubleshooting
- **"Check that the backend is running on port 5000"**: start the server first, and confirm `VITE_API_URL` matches its port.
- **Port already in use**: set a different `PORT` for the server.
- **Admin sign in says incorrect username or password**: check the values in `server/src/config.js`, or the `ADMIN_USERNAME` and `ADMIN_PASSWORD` variables if you set them.
- **Signed out after a restart**: sessions are kept in memory, so restarting the server ends them. Sign in again.
- **Reset all data**: stop the server and delete `server/data/salon.sqlite`. It is recreated with the default services.

## Limitations
This is a local starter project, not a production-ready public booking service. The admin login uses hardcoded credentials and in-memory sessions, and the token is stored in the browser's localStorage. Before going online, use a hashed password and proper sessions, serve over HTTPS, and restrict CORS. There are no payments, SMS or email notifications.
