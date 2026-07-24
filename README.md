# Creative Squad Google Ads CRM

A Vercel-ready CRM dashboard prototype for managing 100 Google Ads clients, live performance tracking, and audit workflows.

## Features

- 100-client command list with searchable Google Ads account IDs.
- Live-tracking KPI cards for spend, conversions, ROAS, and account health.
- Audit center UX for conversion tracking, budget pacing, keyword hygiene, landing page checks, bidding strategy, and creative fatigue.
- Windsor.ai data-sourcing architecture callouts for connecting Google Ads, GA4, Sheets, and reporting exports.
- Built with Vite + React so it can be edited in Replit and deployed to Vercel.

## Replit and Vercel workflow

1. Import this repository into Replit.
2. Add Windsor.ai and Google Ads credentials as secrets/environment variables.
3. Run `npm install` and `npm run dev` to preview the CRM.
4. Push to GitHub and import the repository into Vercel.
5. Vercel build command: `npm run build`; output directory: `dist`.

## Environment variables for production integration

```bash
VITE_WINDSOR_API_KEY=your_windsor_key
VITE_WINDSOR_GOOGLE_ADS_CONNECTOR=google_ads
VITE_REFRESH_INTERVAL_SECONDS=300
```

The current UI uses deterministic sample data for 100 accounts. Replace the sample client generator in `src/main.jsx` with Windsor.ai API responses when production credentials are available.
