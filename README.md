# Tattoo-Friendly Stays & Saunas Japan

Astro + React + TypeScript + Tailwind static site. All content lives in `src/data/*.json`.

- `affiliate-config.json` — the only file to edit for monetization (CJ ad ids, Amazon tag, Rakuten id).
- `stays.json` — listings. Tiers: friendly / sticker / private / nearby. Add `policyUrl` for every entry.
- `cross-promo.json` — `?ref=` welcome banners and sister-site links.
- URL params: `?city=tokyo&tier=friendly,private&price=$&f=sauna&ref=inked-onsen`.

```
npm install
npm run dev      # local
npm run build    # outputs ./dist (Cloudflare Workers static assets via wrangler.jsonc)
npm run update-stays   # policy watcher (set ANTHROPIC_API_KEY for Claude suggestions)
```

Weekly GitHub Action `auto-update.yml` runs the watcher and opens a PR. Enable
Settings → Actions → "Allow GitHub Actions to create and approve pull requests".
`siteUrl` in `src/data/meta.json` must match the deployed URL (also update `public/robots.txt`/`sitemap.xml`).

## Weekly growth rule
Scheduled runs verify listings, add new verified stays, and also ship one item from `docs/IDEAS.md` each week. Add new ideas to that file as you find them. Never invent facts; every claim needs a source.
