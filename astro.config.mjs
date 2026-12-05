import { defineConfig } from 'astro/config'
import svelte from '@astrojs/svelte'
import sitemap from '@astrojs/sitemap'
import cloudflare from '@astrojs/cloudflare'
import tailwindcss from '@tailwindcss/vite'

// For options and such, see https://astro.build/config

export default defineConfig({
	site: 'https://www.prompts4all.com',
	// Page URLs end with a slash: pages are built as `<path>/index.html` and Cloudflare redirects `<path>` to
	// `<path>/`. 'ignore' (not 'always') lets the API keep its URLs without a trailing slash (`/api/user`).
	trailingSlash: 'ignore',
	// Every page is prerendered. The Worker only runs for the two catch-all endpoints (`/api/*` and
	// `/pb-jam/*`, code in `src/server`) and for paths that match no static file.
	output: 'static',
	adapter: cloudflare({
		// No `astro:assets` images are used, so no Cloudflare Images binding is needed.
		imageService: 'passthrough',
	}),
	// Astro sessions are not used (auth is handled in `src/server`), so no SESSION KV namespace is needed.
	session: false,
	compressHTML: true,
	prefetch: true,
	integrations: [svelte(), sitemap()],
	vite: {
		plugins: [tailwindcss()],
	},
})
