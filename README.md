# Perfionix AI Training Program Website

Full-stack Next.js (App Router) + Three.js/R3F + GSAP/Lenis + PostgreSQL/Prisma application built to the **PRD – AI Training Program Website**.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `ADMIN_JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, Cloudinary credentials (`CLOUDINARY_*`), and program placeholders (`NEXT_PUBLIC_PROGRAM_*`, `NEXT_PUBLIC_PAYMENT_QR_URL`, `NEXT_PUBLIC_SOCIAL_*`).

3. Generate Prisma client and push/migrate database schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. Seed the initial Admin account:
   ```bash
   npm run seed-admin
   ```

## Run

- Development server:
  ```bash
  npm run dev
  ```
- Production build & start:
  ```bash
  npm run build
  npm start
  ```

## Routes

- Public pages: `/`, `/about`, `/modules`, `/register`, `/contact`
- Admin panel: `/admin/login`, `/admin`, `/admin/students`, `/admin/payments`
