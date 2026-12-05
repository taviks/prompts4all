import type { Handler } from './router'

// Proxies the Plausible script and its event endpoint through this domain.
const ScriptName = '/all-the-pb/script.js'
const Endpoint = '/all-the-pb/event'

const ScriptWithoutExtension = ScriptName.replace('.js', '')

// The Workers cache. The browser type of `caches` (used for the client code in this project) has no `default`.
const edgeCache = (caches as unknown as { default: Cache }).default

export const analyticsProxy: Handler = async (request, _env, ctx) => {
	const pathname = new URL(request.url).pathname
	const [baseUri, ...extensions] = pathname.split('.')

	if (baseUri.endsWith(ScriptWithoutExtension)) {
		return getScript(request, ctx, extensions)
	} else if (pathname.endsWith(Endpoint)) {
		return postData(request)
	}
	return new Response(null, { status: 404 })
}

async function getScript(request: Request, ctx: ExecutionContext, extensions: string[]) {
	let response = await edgeCache.match(request)
	if (!response) {
		response = await fetch('https://plausible.io/js/plausible.' + extensions.join('.'))
		ctx.waitUntil(edgeCache.put(request, response.clone()))
	}
	return response
}

async function postData(req: Request) {
	const request = new Request(req)
	request.headers.delete('cookie')
	return await fetch('https://plausible.io/api/event', request)
}
