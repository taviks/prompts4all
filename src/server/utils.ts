export function isLocal(request: Request) {
	const { hostname } = new URL(request.url)
	return hostname === '127.0.0.1' || hostname === 'localhost'
}

export function returnError(code: number, errorMessage: unknown = '') {
	return new Response(JSON.stringify(errorMessage), {
		status: code,
	})
}

export function returnErrorIfMissingRequiredParams() {
	return returnError(422, 'missing required param(s)!')
}

export function returnNotSignedIn() {
	return returnError(401, { message: 'Not allowed.' })
}

export function returnTooManyRequests() {
	return returnError(429, { message: 'Too many requests. Wait a minute, then try again.' })
}

/**
 * True when this visitor (by IP address) made too many requests of this kind in the last minute.
 * The limit is in `wrangler.jsonc` (`ratelimits`).
 */
export async function limited(env: Env, request: Request, scope: string): Promise<boolean> {
	const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
	const { success } = await env.LIMITER.limit({ key: `${scope}:${ip}` })
	return !success
}

/** A random whole number from `min` to `max` (both included) from the cryptographic random source. */
export function getSecureRandomInt(min: number, max: number): number {
	const range = max - min + 1
	// Reject values that would make some results more likely than others.
	const limit = Math.floor(0x100000000 / range) * range
	const buffer = new Uint32Array(1)
	do {
		crypto.getRandomValues(buffer)
	} while (buffer[0] >= limit)
	return min + (buffer[0] % range)
}

/** The SHA-256 hash of the text, as 64 hexadecimal characters. */
export async function sha256Hex(text: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
