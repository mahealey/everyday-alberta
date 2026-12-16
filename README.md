# Everyday Alberta

Free, plain-language tools for everyday Albertans: benefits, utility bills, insurance, housing and more.

Built with Next.js (App Router) and Tailwind CSS, deployed on Vercel.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

- `src/lib/tools.ts` lists every tool, its category and status. Add a tool here and it appears on the home page, in the footer and at `/tools/<slug>`.
- `src/app/globals.css` holds the Alberta palette (prairie sky blue, wild rose pink, wheat gold, foothills green).
- `src/components/` has the shared header, footer, tool cards, icons and landscape art.

Independent project, not affiliated with the Government of Alberta.
