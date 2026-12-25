# DubaiFares.com

Independent flight comparison, international route guides, Dubai (`DXB`) customs & transit tools, and automated price drop alerts for travelers flying to Dubai (`DXB`, `DWC`), Abu Dhabi (`AUH`), and Sharjah (`SHJ`).

## Tech Stack
- **Frontend:** Astro 5 + Tailwind CSS v4 (static build to `dist/`)
- **Hosting & APIs:** Cloudflare Pages + Pages Functions (`functions/api/*`)
- **Storage:** Cloudflare KV (`ALERTS_KV`)
- **CMS:** Pages CMS (`cms/sections/*`) managing Markdown collections in `src/content/` and JSON configs in `src/data/`
- **Price Alert Emails:** Separate Cloudflare Cron Worker (`dubaifares-alerts`) + Resend API

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Build static site to ./dist
npm run preview  # Preview production build locally
