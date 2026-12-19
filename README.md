# AutoSuite web + staff app (frontend)

Next.js 14 public website (virtual showroom, book a service, help on the road, trade-in, packages),
owner QR pages, and the role-focused staff app (`/ops`, not linked from the website). Capacitor for iOS and Android.

Backend: `UASE-TECH-STUDIO/autosuite-backend`. Full guide: [PLATFORM-GUIDE.md](PLATFORM-GUIDE.md). Screens: `docs/screenshots/`.

```powershell
npm install
copy .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Deploy on Vercel. Set `NEXT_PUBLIC_API_URL` and the `NEXT_PUBLIC_COMPANY_*` branding values.
