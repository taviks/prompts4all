# Prompts4All

> A free and open-source library of AI prompts.

## TODO: 

- [ ] Add contribution guidelines
- [ ] Add contribution templates
- [ ] Add tags
- [ ] Add "tips" collection

## Development

Requires Node 24.

- `npm run develop`: local site and API at http://localhost:4321 (the API uses a local data store in `.wrangler/`). No email is sent locally; the sign-in code is printed in the terminal.
- `npm run check`: type check.
- `npm run build`, then `npm run preview`: run the production build locally.
- `npm run buildAndDeployProduction`: build and deploy the Cloudflare Worker (`wrangler.jsonc`).

The pages are static files. The Worker in `src/worker.ts` answers `/api/*` (code in `src/server/`), the analytics proxy, and unknown paths (404 page).
