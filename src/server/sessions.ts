import { parseCookie } from 'cookie'
import { kvKeyPrefix } from '../constants'
import { sha256Hex } from './utils'

export type AuthSession = {
	userId: string
	createdAt: number
	/** True when the visitor still has the old cookie format (see `getLegacySession`). */
	isLegacy?: boolean
}

const cookieName = 'prompts4all_authSession'

// The value of a current cookie is this prefix and a random token.
const tokenCookiePrefix = 'v2.'

const sessionLifetimeInSeconds = 365 * 24 * 60 * 60

// Session records are in the AuthSessionsByUserId store. The key holds a hash of the token, not the token,
// so that a copy of the store cannot be used to sign in.
const sessionKey = async (token: string) => 'authSessionToken_' + (await sha256Hex(token))

function createToken() {
	const bytes = crypto.getRandomValues(new Uint8Array(32))
	return btoa(String.fromCharCode(...bytes))
		.replaceAll('+', '-')
		.replaceAll('/', '_')
		.replaceAll('=', '')
}

/**
 * Starts a session for this user and returns the `Set-Cookie` header value for it.
 *
 * The cookie holds only a random token. The server finds the user from the session record,
 * thus a visitor cannot make a valid cookie for another account.
 */
export async function createSession(env: Env, userId: string): Promise<string> {
	const token = createToken()
	const session: AuthSession = { userId, createdAt: Date.now() }

	await env.AuthSessionsByUserId.put(await sessionKey(token), JSON.stringify(session), {
		expirationTtl: sessionLifetimeInSeconds,
	})

	return `${cookieName}=${tokenCookiePrefix}${token}; Max-Age=${sessionLifetimeInSeconds}; SameSite=Lax; Secure; Path=/; HttpOnly`
}

/** The session of the visitor who made this request, or `undefined` when the visitor is not signed in. */
export async function getAuthSession(request: Request, env: Env): Promise<AuthSession | undefined> {
	const value = parseCookie(request.headers.get('cookie') || '')[cookieName]
	if (!value) return undefined

	if (value.startsWith(tokenCookiePrefix)) {
		const session = await env.AuthSessionsByUserId.get<AuthSession>(
			await sessionKey(value.slice(tokenCookiePrefix.length)),
			'json',
		)
		return session ?? undefined
	}

	return getLegacySession(value, env)
}

/**
 * Before December 2026 the cookie was the JSON text `{"userId":…,"createdAt":…}` and the server did not check it.
 * Such a cookie is now accepted only when it is the same as the record that sign-in wrote for that user,
 * and `/api/user` then replaces it with a current cookie.
 *
 * To remove this function: delete all `authSessionByUserId_*` records (that signs out visitors who did not come
 * back after the change), then delete this function.
 */
async function getLegacySession(cookieValue: string, env: Env): Promise<AuthSession | undefined> {
	let claimed: Partial<AuthSession>
	try {
		claimed = JSON.parse(cookieValue)
	} catch {
		return undefined
	}

	if (typeof claimed?.userId !== 'string' || typeof claimed.createdAt !== 'number') return undefined

	const stored = await env.AuthSessionsByUserId.get<AuthSession>(
		kvKeyPrefix.AuthSessionsByUserId + claimed.userId,
		'json',
	)

	if (!stored || stored.userId !== claimed.userId || stored.createdAt !== claimed.createdAt) return undefined

	return { userId: stored.userId, createdAt: stored.createdAt, isLegacy: true }
}
