# LankaBus 🚌

A modern Sri Lanka bus ticketing platform built with **Next.js 15**, **PostgreSQL (NeonDB)**, and **JWT authentication**. Fully deployable on **Vercel**.

---

## Features

- **4 user roles** — Passenger, Driver, Fleet Owner, Admin
- **Online seat booking** with live seat availability
- **JWT auth** via HTTP-only cookies (no Firebase)
- **PostgreSQL on NeonDB** — serverless, globally distributed
- **Admin CRUD** — routes, buses, drivers
- **Owner earnings** — 10% auto-calculated on every booking
- **Driver emergency alerts**
- **Contact/feedback** system
- Dark theme with yellow accents — same design as the original

---

## Tech Stack

| Layer         | Technology                                 |
| ------------- | ------------------------------------------ |
| Framework     | Next.js 15 (App Router)                    |
| Database      | PostgreSQL via [NeonDB](https://neon.tech) |
| Auth          | JWT (`jose`) + bcryptjs                    |
| Styling       | Tailwind CSS v4                            |
| Icons         | Lucide React                               |
| UI components | Radix UI                                   |
| Deployment    | Vercel                                     |

---

## Getting Started

### 1. Clone and install

```bash
cd bus-booking-new
npm install
```

### 2. Set up NeonDB

1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new **project** (e.g. `lankabus`)
3. Copy the **Connection string** — it looks like:
   ```
   postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### 3. Configure environment variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=your_super_secret_key_at_least_32_chars_long
```

> Generate a strong JWT secret: `openssl rand -base64 32`

### 4. Run database migration

```bash
node scripts/migrate.js
```

This creates all tables and seeds 8 Sri Lanka routes.

### 5. Start the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
bus-booking-new/
├── app/
│   ├── api/                # REST API route handlers
│   │   ├── auth/           # login, register, me, logout
│   │   ├── users/          # profile management
│   │   ├── routes/         # bus routes CRUD
│   │   ├── buses/          # fleet management
│   │   ├── bookings/       # booking + seat availability
│   │   ├── alerts/         # driver emergency alerts
│   │   ├── earnings/       # owner earnings
│   │   └── feedback/       # contact form submissions
│   ├── auth/               # login + register pages
│   ├── dashboard/          # role-based dashboards
│   ├── booking/[id]/       # seat selection + payment
│   ├── routes/             # route listing
│   ├── account/            # profile settings
│   ├── about/
│   ├── contact/
│   └── help/
├── components/
│   ├── layout/             # MainNav, SiteFooter
│   ├── booking/            # TicketReceipt
│   ├── auth/               # ProtectedRoute
│   └── ui/                 # modal, popover, skeleton
├── context/
│   └── AuthContext.tsx     # JWT session state
├── lib/
│   ├── db.ts               # NeonDB connection
│   ├── auth.ts             # JWT helpers
│   └── utils.ts            # cn(), generateBookingId()
├── scripts/
│   ├── schema.sql          # PostgreSQL DDL + seed data
│   └── migrate.js          # migration runner
├── types/
│   └── index.ts            # TypeScript interfaces
└── providers/
    └── ThemeProvider.tsx
```

---

## API Reference

| Method    | Route                 | Auth   | Description             |
| --------- | --------------------- | ------ | ----------------------- |
| POST      | `/api/auth/register`  | None   | Create account          |
| POST      | `/api/auth/login`     | None   | Login, sets cookie      |
| GET       | `/api/auth/me`        | Cookie | Get current session     |
| POST      | `/api/auth/logout`    | Cookie | Clear session cookie    |
| GET       | `/api/routes`         | None   | List all routes         |
| POST      | `/api/routes`         | Admin  | Create route            |
| DELETE    | `/api/routes/:id`     | Admin  | Delete route            |
| GET       | `/api/buses`          | None   | List buses (filterable) |
| POST      | `/api/buses`          | Admin  | Create bus              |
| DELETE    | `/api/buses/:id`      | Admin  | Delete bus              |
| GET       | `/api/bookings`       | User   | Get user bookings       |
| POST      | `/api/bookings`       | User   | Create booking          |
| PATCH     | `/api/bookings/:id`   | User   | Cancel booking          |
| GET       | `/api/bookings/seats` | None   | Get booked seats        |
| GET       | `/api/users`          | Admin  | List users by role      |
| GET/PATCH | `/api/users/:id`      | User   | Profile management      |
| POST      | `/api/alerts`         | Driver | Send emergency alert    |
| GET       | `/api/alerts`         | Admin  | View all alerts         |
| POST      | `/api/feedback`       | None   | Submit contact form     |
| GET       | `/api/feedback`       | Admin  | View all feedback       |
| GET       | `/api/earnings`       | Owner  | View earnings           |

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/bus-booking-new.git
git push -u origin main
```

### 2. Import on Vercel

1. Go to [vercel.com](https://vercel.com) and click **Add New Project**
2. Import your GitHub repository
3. Set **Framework Preset** to `Next.js`
4. Add environment variables:
   - `DATABASE_URL` — your NeonDB connection string
   - `JWT_SECRET` — your secret key

### 3. Deploy

Click **Deploy**. Vercel will build and deploy automatically.

> **NeonDB tip**: In Vercel, set `DATABASE_URL` to the **pooled connection** string (use the one with `-pooler` in the hostname for better performance with serverless functions).

---

## Creating an Admin Account

After deploying, register an account normally, then run this SQL on NeonDB:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## Environment Variables

| Variable       | Description                               | Required |
| -------------- | ----------------------------------------- | -------- |
| `DATABASE_URL` | NeonDB PostgreSQL connection string       | ✅       |
| `JWT_SECRET`   | Secret for signing JWT tokens (32+ chars) | ✅       |

---

## License

MIT
