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

## Switch to electric (website)
The home page is built to convince drivers to switch: animated road hero with on/off sound, Should I switch? quiz, myths vs facts, savings calculator, payment estimator, swipeable showroom, photo and video gallery, a glowing Quick start everywhere and a Home button on every page. See PROJECT-NOTES.md.
