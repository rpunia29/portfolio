# rpunia.com

Personal portfolio: one quiet column of text that opens up when you touch it.

**Live:** [rpunia.com](https://rpunia.com)

## Stack

- React 19 + TypeScript, built with Vite (`vite-react-ssg` for static generation)
- Tailwind CSS v4
- Social card drawn at author time by `pnpm gen:og` (Satori + resvg)
- Deployed on Cloudflare Workers as static assets

## Development

```sh
pnpm install
pnpm dev      # Vite dev server (UI only)
pnpm build    # typecheck + static build → dist/
pnpm lint     # eslint
pnpm cf:dev   # build + serve it locally (wrangler dev)
pnpm deploy   # build + wrangler deploy to Cloudflare
```

## Deployment

`wrangler.jsonc` serves `dist/` as static assets, falling back to `index.html`.

## Notes

- All the words live in `src/content.ts`.
- Projects open at `/#rail-disha` and so on (`src/lib/use-page.ts`). Moving between them uses the View Transitions API.
- The dot pictures are drawn as text in `src/lib/signs.ts`.
- The theme is restored before first paint by an inline script in `index.html`.
- Press `?` or `Ctrl+K` on the site for the shortcuts.
