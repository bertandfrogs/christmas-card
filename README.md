# christmas-card

A virtual christmas card for family and friends

## Running it

```sh
npm install
npm run db:migrate   # once: creates the local guestbook database
npm run dev          # the site (Vite) and the guestbook API (Wrangler) together
```

## Guestbook

- `worker/index.ts` is the API, `shared/guestbook.ts` holds the page format and limits, and `migrations/` the database table.
- Each browser keeps a private token in localStorage. Saving with the same token replaces that browser's page, so there is one page per browser and it can be edited.
- Pages are stored in a Cloudflare D1 database.

First deploy:

```sh
npx wrangler login
npx wrangler d1 create christmas-card-guestbook   # paste the id it prints into wrangler.jsonc
npm run db:migrate:live
npx wrangler secret put ADMIN_SECRET              # any long random password
npm run deploy
```

To remove a page, find its `id` at `/api/guestbook`, then:

```sh
curl -X DELETE https://christmas.skrewt.dev/api/guestbook/PAGE_ID -H "Authorization: Bearer YOUR_ADMIN_SECRET"
```
