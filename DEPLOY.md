# BL Tracker — Deployment Guide

## 1. Local development (first run)

```bash
cd bl-tracker
npm install
cp .env.example .env.local   # fill in your keys
npm run dev                   # http://localhost:3000
```

Without keys the app returns **mock data** so you can verify the UI works.

---

## 2. Wire up a real carrier API

Open `app/api/track/route.ts` and follow the comments in the `REAL API CALL` block.

You need two things:

| Variable | What it is |
|---|---|
| `CARRIER_API_URL` | The carrier's tracking endpoint URL |
| `CARRIER_API_KEY` | Your API key / Bearer token |

Once the code block is uncommented and your `mapCarrierResponse()` mapper fills the `TrackingResponse` type, the mock path is bypassed automatically.

---

## 3. Deploy to Vercel

```bash
# install Vercel CLI once
npm i -g vercel

# from the project root
vercel
```

Then go to **Vercel → Project → Settings → Environment Variables** and add:

```
CARRIER_API_URL   =  https://api.yourcarrier.com/track
CARRIER_API_KEY   =  sk-xxxxxxxxxxxxxxxx
```

> Keys never touch GitHub — they live only in Vercel's encrypted env store.

---

## 4. Private GitHub repo (recommended)

```bash
git init
git add .
git commit -m "initial"
gh repo create bl-tracker --private --source=. --push
```

Connect the private repo in Vercel → Add New Project → Import Git Repository.

---

## 5. 8-hour auto-logout

Implemented in `lib/useSession.ts`. It uses **sessionStorage** (cleared on tab close) to stamp the session start time and checks every 60 seconds. No server state involved — works with or without authentication.

To change the timeout, edit `SESSION_DURATION_MS` in that file.

---

## File structure

```
bl-tracker/
├── app/
│   ├── api/track/route.ts   ← carrier API call (server-side, keys stay here)
│   ├── layout.tsx
│   ├── page.tsx             ← search form + result
│   └── globals.css
├── components/
│   └── TrackingResult.tsx   ← result card (status, dates, containers)
├── lib/
│   ├── types.ts             ← shared TypeScript types
│   ├── mockData.ts          ← mock response (remove once real API is wired)
│   └── useSession.ts        ← 8-hour session hook
├── .env.example             ← template — copy to .env.local
└── .gitignore               ← excludes .env.local and node_modules
```
