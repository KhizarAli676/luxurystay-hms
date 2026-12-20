# LuxuryStay Hotel Management System
React (Vite) + Express (Node.js) + Supabase (Postgres database and login).

```
React website  ->  Express API (/api)  ->  Supabase (Postgres + Auth)
 client/            server/                 database/schema.sql
```
Express checks the login token and the user's role on every request, validates the input, works out invoices and reports,
and talks to Supabase **as the logged-in user**, so the database's own security rules (RLS) still apply underneath.
Only the publishable key is used. Never put a "secret" or "service_role" key in this project.

## 1. Create the tables (once)
Supabase > SQL Editor > New query > paste all of `database/schema.sql` > Run.
It creates the tables, security rules, functions, 8 sample rooms and 2 sample guests.

## 2. Start the project
```
cd luxurystay-hms
code .
npm run setup     # installs root, server and client (once)
npm run dev       # API on http://localhost:5000 and website on http://localhost:5173
```
Settings are in `server/.env` (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PORT, CLIENT_URL).

## 3. Make your first admin (once)
1. Open http://localhost:5173 and choose "Guest? Create an account". Sign up with your email.
   (If Supabase asks to confirm the email, click the link in the mail, or turn off
   Authentication > Providers > Email > "Confirm email" while developing.)
2. In Supabase SQL Editor run, with your own email:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Log out and log in again. Open **Staff** to promote others to manager, receptionist or housekeeping.

## API (server/routes)
| Route | Who | What |
|---|---|---|
| POST /api/auth/login, /register, /refresh; GET /api/auth/me | everyone | login, guest sign-up, token refresh |
| /api/users | admin | list people, change role, deactivate |
| /api/rooms (+ /:id/status, /numbers) | staff (edit: admin, manager) | inventory and live status |
| /api/guests | admin, manager, receptionist | guest profiles |
| /api/bookings (+ /:id/status, /:id/extras, /:id/invoice) | front desk | book, check in/out, services, invoice |
| /api/tasks | everyone (guests see their own) | cleaning, maintenance, guest requests |
| /api/feedback | everyone post, staff read | ratings and comments |
| /api/settings | staff read, admin edit | tax, policy, services |
| /api/notifications | staff | alerts |
| /api/reports/summary | front desk | occupancy, revenue, 7-day demand outlook |

## Roles
admin: everything. manager: all except Staff and Settings. receptionist: dashboard, rooms, bookings, guests, billing, feedback.
housekeeping: rooms (status) and housekeeping tasks. guest: own requests and feedback.

## Deploy
`npm run build`, then `npm start`: Express serves the built website and the API from one address.
On a host, set the same variables as in `server/.env`.

### Vercel (configured, not deployed)
`vercel.json` contains the build settings for the Vite frontend (`client/`). Nothing is deployed
automatically — to deploy later, import the GitHub repo in Vercel and set the environment variable
`VITE_API_URL` to the public URL of the Express API. The Express server (`server/`) is not part of
this static Vercel site; host it separately and allow the Vercel domain in `CLIENT_URL` (CORS).

Not included: automated tests, sending email from the server, payment gateway.
