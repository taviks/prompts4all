# Prompts4All

> A free and open-source library of AI prompts.

## TODO: 

- [ ] Add contribution guidelines
- [ ] Add contribution templates
- [ ] Add tags
- [ ] Add "tips" collection

## Development

Requires Node 26 (see `.node-version`) and pnpm (the version is pinned in `package.json`). Run `pnpm install` first.

- `pnpm run develop`: local site and API at http://localhost:4321 (the API uses a local data store in `.wrangler/`). No email is sent locally; the sign-in code is printed in the terminal.
- `pnpm run check`: type check.
- `pnpm run build`, then `pnpm run preview`: run the production build locally.
- `pnpm run buildAndDeployProduction`: build and deploy the Cloudflare Worker (`wrangler.jsonc`).

The pages are static files. The Worker answers `/api/*` and the analytics proxy (the two catch-all endpoints in `src/pages/api/` and `src/pages/pb-jam/`, with the code in `src/server/`), and unknown paths (404 page).

## License

The code and the prompts that were written for this site are under the [MIT License](LICENSE). A prompt that has a `source` came from that source and keeps the terms of that source. A prompt that has only `inspiredBy` was written for this site from an idea in that post, and the link gives credit for the idea.
