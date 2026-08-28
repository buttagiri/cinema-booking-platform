# Vilva — Cinema Ticket Booking Platform

A full-stack, production-style cinema ticket booking platform. Customers browse
movies, pick a show, select seats on a live seat map, and book as a **guest**
(name + mobile number, no account). Cinema staff manage movies, cinemas,
screens, shows, and bookings from a JWT-protected admin dashboard.

---

## 1. Architecture

```
PUBLIC GUEST CUSTOMERS                    AUTHENTICATED ADMIN
  + mobile number                           + JWT login
  + movie/cinema/show/seat selection         + admin dashboard
  + booking                                  + movie/cinema/screen/
  + unique booking reference                   show/booking management
  + digital ticket
```

Customers never create an account. A booking is looked up later with its
**booking reference + mobile number** — nothing is exposed via sequential
database IDs.

## 2. Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Java 17, Spring Boot 3.3, Spring Web, Spring Data JPA (Hibernate), Spring Security, JWT (jjwt) |
| Database | MySQL |
| Build | Maven (backend), npm (frontend) |

## 3. Database Design

```
Admin
Movie
Cinema  1───N  Screen  1───N  Seat
Movie   1───N  Show ───N:1─── Screen
Show    1───N  Booking
Booking 1───N  BookingSeat  N───1  Seat
```

`booking_seats` has one row per booked seat (never a comma-separated seat-id
string). It carries a **unique constraint on `(show_id, seat_id)`** — this is
the authoritative guard against two customers booking the same seat for the
same show. The service layer also does an optimistic pre-check for a fast,
friendly error message, but the database constraint is what actually
guarantees correctness under concurrent requests; a losing request gets a
`DataIntegrityViolationException`, which the global exception handler turns
into a clean `409 Selected seat is no longer available`.

## 4. Key Implementation Decisions

- **Guest bookings only.** No customer accounts, no passwords. `Booking`
  stores `customerName` + `customerMobile` directly.
- **Seat concurrency** is solved with a DB unique constraint (see above), not
  frontend logic or a hand-rolled distributed lock.
- **Booking reference** (`CIN-XXXXXX`) is a random, human-friendly code
  distinct from the auto-increment primary key, generated with a collision
  check against the database.
- **Payment**: no real gateway is wired up (per spec, none was required for
  v1). Bookings are confirmed instantly as a **mock payment success** — the
  `Booking.expiresAt` field and `PENDING` status exist so a real
  payment/temporary-hold flow can be dropped in later without a schema
  change (set status to `PENDING` + `expiresAt` on seat selection, flip to
  `CONFIRMED` only after a payment webhook succeeds, and sweep expired
  `PENDING` rows on a schedule).
- **OTP**: architected for, not implemented. `customerMobile` is already
  captured on every booking; adding OTP later means inserting a verification
  step before booking creation and optionally an `OtpVerification` table —
  no changes needed to the booking flow itself.
- **Admin auth**: Spring Security + JWT, BCrypt-hashed passwords. Public
  endpoints (`/api/movies`, `/api/cinemas`, `/api/shows/**`, `/api/bookings`)
  are open; everything under `/api/admin/**` (except `/api/admin/auth/login`)
  requires a valid bearer token.
- **Show overlap validation**: creating/editing a show checks every other
  active show on the same screen and date for a time overlap and rejects it
  with `409 Conflict`.
- **Soft deletion**: movies, cinemas, and shows are deactivated (`active =
  false`), not hard-deleted, to preserve booking history.

## 5. Project Structure

```
cinema-booking/
├── backend/
│   └── src/main/java/com/example/cinemabooking/
│       ├── config/       (SecurityConfig, DataSeeder)
│       ├── controller/   (public + admin REST controllers)
│       ├── dto/          (ApiResponse, request/response DTOs)
│       ├── entity/       (JPA entities)
│       ├── repository/   (Spring Data repositories)
│       ├── security/     (JwtUtil, JwtAuthFilter)
│       ├── service/      (business logic)
│       └── exception/    (ApiException, @RestControllerAdvice handler)
└── frontend/
    └── src/
        ├── components/   (Navbar, MovieCard, Modal, loading/empty/error states…)
        ├── context/       (BookingContext — in-progress booking selection)
        ├── layouts/       (SiteLayout, AdminLayout)
        ├── pages/         (customer flow pages)
        ├── pages/admin/   (admin dashboard pages)
        └── services/      (api.js — Axios client + endpoint wrappers)
```

## 6. Running Locally

### Prerequisites
- Java 17+, Maven, Node.js 18+, MySQL 8 running locally.

### Database
```sql
CREATE DATABASE cinema_booking;
```
(Or let it auto-create — `application.properties` has
`createDatabaseIfNotExist=true`.)

### Backend
```bash
cd backend
cp .env.example .env   # then edit DB_USERNAME / DB_PASSWORD
export $(cat .env | xargs)   # or use your preferred env-loading method
mvn spring-boot:run
```
Runs on `http://localhost:8080`. On first boot it seeds:
- An admin user: **username `admin`, password `admin123`**
- 8 sample movies, 3 cinemas (6 screens total), seats, and several days of
  shows.

> This sandbox could not reach Maven Central to run a live `mvn compile`
> (network egress here is restricted to a small allowlist that doesn't
> include the Maven repo), so the backend was reviewed manually rather than
> build-verified. Run `mvn spring-boot:run` yourself the first time and check
> the console for any dependency-resolution or compile errors.

### Frontend
```bash
cd frontend
cp .env.example .env   # VITE_API_BASE_URL defaults to http://localhost:8080/api
npm install
npm run dev
```
Runs on `http://localhost:5173`. **This was built and verified successfully
in this environment** (`npm run build` completes with zero errors).

### Admin Login
Go to `http://localhost:5173/admin/login` → `admin` / `admin123`.

## 7. API Overview

**Public**
```
GET  /api/movies
GET  /api/movies/{id}
GET  /api/cinemas
GET  /api/movies/{movieId}/shows?date=YYYY-MM-DD
GET  /api/shows/{showId}
GET  /api/shows/{showId}/seats
POST /api/bookings
GET  /api/bookings/lookup?bookingReference=..&mobile=..
```

**Admin** (Bearer JWT required, except login)
```
POST   /api/admin/auth/login
GET/POST/PUT/DELETE  /api/admin/movies[/{id}]
GET/POST/PUT/DELETE  /api/admin/cinemas[/{id}]
GET     /api/admin/cinemas/{id}/screens
POST    /api/admin/screens/cinema/{cinemaId}
PUT     /api/admin/screens/{id}
GET/POST/PUT/DELETE  /api/admin/shows[/{id}]
GET     /api/admin/bookings
GET     /api/admin/dashboard
```

All responses follow:
```json
{ "success": true, "message": "...", "data": { ... } }
```

## 8. Testing the Critical Flow

1. Open the site → browse **Now Showing** → pick a movie.
2. Choose a date, cinema, and showtime.
3. Select seats on the live map (available / selected / booked / premium).
4. Enter name + mobile number → **Confirm Booking**.
5. See the confirmation screen with the generated booking reference.
6. View / print the digital ticket (with QR code).
7. Go to **My Booking**, look it up with the reference + mobile number.
8. **Concurrency check**: open the same show's seat map in two tabs, select
   the same seat, submit both — only one succeeds; the second gets
   `409 Selected seat is no longer available`.
9. Log into `/admin/login`, confirm the dashboard stats, and CRUD a movie,
   cinema, screen, and show. Try scheduling two overlapping shows on the same
   screen — it should be rejected.

## 9. Future Improvements (architected for, not built)

- Real payment gateway (Razorpay/Stripe) wired into the existing
  `PENDING → CONFIRMED` status transition.
- OTP verification on the mobile number before booking confirmation.
- SMS/email confirmation, ticket cancellation & refunds, coupons.
- Temporary seat hold with an expiry sweep job (schema already supports it
  via `Booking.expiresAt`).
