# BotOdds — Crowd vs Data

Hackathon starter for a BattleBots matchup dashboard: public fan sentiment versus fight-performance data.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Bright Data integration

1. Copy `.env.example` to `.env.local`.
2. Put `BRIGHT_DATA_API_KEY` in `.env.local`; do not commit it or expose it to the browser.
3. Make public-source requests in `app/api/bright-data/route.ts`.
4. Add only source-verified results to `src/server/performance-data.ts` (or replace it with a database/cache) so the demo remains fast.

The current catalogue contains two source-verified historical results from official BattleBots robot-profile pages. Expand it only with source-backed records.

## Fan pulse

The **Load fan pulse** button calls `POST /api/fan-pulse`, which sends the four configured official Pro League video URLs to Bright Data's YouTube Comments API. It is never called automatically, so reviewing the app does not spend credits. The server uses `BRIGHT_DATA_API_KEY`; the browser never receives the key.

## Scope

This is an analytics/prediction demo only. It does not take wagers, show odds, or provide betting functionality.
