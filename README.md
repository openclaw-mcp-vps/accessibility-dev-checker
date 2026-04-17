# Accessibility Dev Checker

Accessibility Dev Checker is a Next.js 15 application that provides real-time accessibility analysis with screen reader announcement simulation, keyboard navigation checks, and ARIA validation.

## Features

- App Router + TypeScript + Tailwind CSS v4 dark UI
- Accessibility analysis API powered by Puppeteer + axe-core
- Screen reader output simulation and keyboard issue detection
- Lemon Squeezy paywall flow with cookie-based access
- WebSocket endpoint for IDE extension integration
- VS Code extension sample and JetBrains plugin action sample
- GitHub Action composite action for CI checks

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set these environment variables:

- `NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID`
- `NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID`
- `LEMON_SQUEEZY_WEBHOOK_SECRET`

## API

- `GET /api/health` -> `{ "status": "ok" }`
- `POST /api/analyze` with `{ "html": "..." }`
