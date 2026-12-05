import { kvKeyPrefix } from '../../constants'
import { clearAuthCode, emailKeyFor, getAuthCode, recordWrongAuthCode } from '../auth-codes'
import type { Handler } from '../router'
import { createSession } from '../sessions'
import { createUser, findUserIdByEmail } from '../users'
import * as utils from '../utils'

/**
 * Sign-in step 2: checks the code from the email. If it is correct, the visitor is signed in.
 * A visitor without an account gets one here, because the address is now confirmed.
 */
export const verifyAuthCode: Handler = async (request, env, ctx) => {
	const { searchParams } = new URL(request.url)

	const authCode = searchParams.get('code')
	const email = searchParams.get('email')

	if (!authCode || !email) {
		return utils.returnErrorIfMissingRequiredParams()
	}

	if (await utils.limited(env, request, 'auth-verify')) {
		return utils.returnTooManyRequests()
	}

	const timestamp = Date.now()

	/*
	1. Check the code that was sent to this email address.
	*/

	const emailKey = await emailKeyFor(email)
	const expectedAuthCode = await getAuthCode(env, emailKey)

	if (!expectedAuthCode) {
		return utils.returnError(405, { message: 'Code not found.' })
	}

	if (authCode !== expectedAuthCode) {
		// A code stops working after a few wrong tries, so that it cannot be guessed.
		await recordWrongAuthCode(env, emailKey)
		return utils.returnError(405, { message: 'No match.' })
	}

	/*
	2. Delete the code to ensure it cannot be used again.
	*/

	await clearAuthCode(env, emailKey)

	/*
	3. Find the account, or make it.
	*/

	let userId = await findUserIdByEmail(env, email)

	if (userId) {
		const userJson = await env.Users.get(kvKeyPrefix.Users + userId)
		const user = userJson ? JSON.parse(userJson) : {}

		// In the background, since we don't need this to block the response.
		ctx.waitUntil(
			env.Users.put(
				kvKeyPrefix.Users + userId,
				JSON.stringify({
					...user,
					// Until December 2026 `lastAuthenticatedAt` was written only at the first sign-in.
					firstAuthenticatedAt: user.firstAuthenticatedAt ?? user.lastAuthenticatedAt ?? timestamp,
					lastAuthenticatedAt: timestamp,
				}),
			),
		)
	} else {
		userId = await createUser(env, email, timestamp)
	}

	/*
	4. Start the session and return its cookie
	*/

	return new Response(JSON.stringify({ message: 'Success.' }), {
		headers: { 'Set-Cookie': await createSession(env, userId) },
		status: 200,
	})
}
