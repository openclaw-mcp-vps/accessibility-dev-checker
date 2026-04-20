# Build Task: accessibility-dev-checker

Build a complete, production-ready Next.js 15 App Router application.

PROJECT: accessibility-dev-checker
HEADLINE: Real-time accessibility testing for blind developers
WHAT: A real-time accessibility testing tool that integrates with your IDE and CI/CD pipeline to catch screen reader issues, keyboard navigation problems, and ARIA violations as you code. Provides instant feedback with actual screen reader output simulation.
WHY: Blind developers currently can't efficiently test their own code's accessibility, and sighted developers ship inaccessible features because they can't experience what screen readers actually announce. Manual accessibility audits happen too late and miss edge cases.
WHO PAYS: Frontend developers at tech companies building customer-facing products, especially those with accessibility requirements or blind team members. Teams that have been burned by accessibility lawsuits or failed audits.
NICHE: accessibility-tools
PRICE: $$12/mo

ARCHITECTURE SPEC:
A Next.js web app with IDE extensions that provides real-time accessibility testing through WebSocket connections to screen reader simulation engines. The core service analyzes DOM changes and ARIA patterns, returning instant feedback with simulated screen reader announcements and keyboard navigation paths.

PLANNED FILES:
- pages/api/analyze.js
- pages/api/websocket.js
- pages/api/auth/[...nextauth].js
- pages/api/webhooks/lemonsqueezy.js
- components/Dashboard.js
- components/AccessibilityReport.js
- components/ScreenReaderSimulator.js
- lib/accessibility-engine.js
- lib/screen-reader-simulator.js
- lib/aria-validator.js
- lib/keyboard-nav-checker.js
- extensions/vscode/extension.js
- extensions/vscode/package.json
- pages/index.js
- pages/dashboard.js
- pages/pricing.js

DEPENDENCIES: next, tailwindcss, next-auth, prisma, @prisma/client, ws, axe-core, jsdom, cheerio, lemonsqueezy.js, stripe, react-hot-toast, framer-motion, lucide-react

REQUIREMENTS:
- Next.js 15 with App Router (app/ directory)
- TypeScript
- Tailwind CSS v4
- shadcn/ui components (npx shadcn@latest init, then add needed components)
- Dark theme ONLY — background #0d1117, no light mode
- Lemon Squeezy checkout overlay for payments
- Landing page that converts: hero, problem, solution, pricing, FAQ
- The actual tool/feature behind a paywall (cookie-based access after purchase)
- Mobile responsive
- SEO meta tags, Open Graph tags
- /api/health endpoint that returns {"status":"ok"}
- NO HEAVY ORMs: Do NOT use Prisma, Drizzle, TypeORM, Sequelize, or Mongoose. If the tool needs persistence, use direct SQL via `pg` (Postgres) or `better-sqlite3` (local), or just filesystem JSON. Reason: these ORMs require schema files and codegen steps that fail on Vercel when misconfigured.
- INTERNAL FILE DISCIPLINE: Every internal import (paths starting with `@/`, `./`, or `../`) MUST refer to a file you actually create in this build. If you write `import { Card } from "@/components/ui/card"`, then `components/ui/card.tsx` MUST exist with a real `export const Card` (or `export default Card`). Before finishing, scan all internal imports and verify every target file exists. Do NOT use shadcn/ui patterns unless you create every component from scratch — easier path: write all UI inline in the page that uses it.
- DEPENDENCY DISCIPLINE: Every package imported in any .ts, .tsx, .js, or .jsx file MUST be
  listed in package.json dependencies (or devDependencies for build-only). Before finishing,
  scan all source files for `import` statements and verify every external package (anything
  not starting with `.` or `@/`) appears in package.json. Common shadcn/ui peers that MUST
  be added if used:
  - lucide-react, clsx, tailwind-merge, class-variance-authority
  - react-hook-form, zod, @hookform/resolvers
  - @radix-ui/* (for any shadcn component)
- After running `npm run build`, if you see "Module not found: Can't resolve 'X'", add 'X'
  to package.json dependencies and re-run npm install + npm run build until it passes.

ENVIRONMENT VARIABLES (create .env.example):
- NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID
- NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID
- LEMON_SQUEEZY_WEBHOOK_SECRET

After creating all files:
1. Run: npm install
2. Run: npm run build
3. Fix any build errors
4. Verify the build succeeds with exit code 0

Do NOT use placeholder text. Write real, helpful content for the landing page
and the tool itself. The tool should actually work and provide value.
