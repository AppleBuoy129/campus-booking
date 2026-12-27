# Campus Resource Booking: frontend (variant 0, lab equipment and loans)

Jamil Ahmad · FA23-BCS-038

Next.js 15 App Router, TypeScript, Tailwind CSS, NextAuth, TanStack Query, pino.

## Run

```bash
npm install
cp .env.example .env.local   # then set NEXTAUTH_SECRET
npm run dev
```

Test users: `student1` / `pass1234` and `staff1` / `pass1234`.

```bash
npm test            # Jest + React Testing Library
npm run test:e2e    # Playwright (uses the installed Microsoft Edge)
```

## About the API

The app talks to the API at `API_BASE_URL`. A stand-in that follows the exam's endpoint table is included at
`/api/v1` (`app/api/v1/[...path]/route.ts`), so this can be the app's own URL. It keeps data **in memory**: loans
reset on restart, and on Vercel also when a new serverless instance starts. It adds one endpoint that is not in the
table, `GET /api/v1/bookings` (staff only), which the staff page uses to list loans.

## Deploy to Vercel

1. Import the GitHub repository in Vercel (framework preset: Next.js).
2. Add environment variables: `NEXTAUTH_SECRET` (long random string) and `API_BASE_URL` (the deployed URL, for
   example `https://your-project.vercel.app`).
3. Redeploy after setting them, then check `https://your-project.vercel.app/api/health`.

See [DECISIONS.md](DECISIONS.md) for the rendering strategies and `evidence/` for test and log output.
