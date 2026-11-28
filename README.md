# Rakan Al Hakim | Engineering Portfolio

Premium personal engineering portfolio for [rakan-portfolio.netlify.app](https://rakan-portfolio.netlify.app).

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Netlify (`@netlify/plugin-nextjs`)

## Structure

- `/` | Home
- `/work` | Project archive + filters
- `/work/[slug]` | Case studies
- `/profile` | Interactive technical profile
- `/industries` | Industry application profile
- `/journey` | Technical evolution timeline
- `/about` | Engineering approach
- `/contact` | Contact

Content lives in `lib/` (`projects.ts`, `domains.ts`, `industries.ts`, `journey.ts`).

## Local development

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL=https://rakan-portfolio.netlify.app` in Netlify for absolute Open Graph URLs.

## Content accuracy

See `CONTENT_CONFIRMATIONS.md` for placeholders and items requiring confirmation before deeper publication.
