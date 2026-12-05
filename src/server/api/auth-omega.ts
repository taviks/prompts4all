import { kvKeyPrefix } from '../../constants'
import { authCodeKey, clearAuthCode, recordWrongAuthCode } from '../auth-codes'
import type { Handler } from '../router'
import * as utils from '../utils'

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
	1. Check for existence of auth code stored by the user's ID.
	*/

	const userId = await env.UserIdsByEmail.get(kvKeyPrefix.UserIdsByEmail + email)

	const maybeAuthCodeFromUserId = userId ? await env.AuthCodesByUserId.get(authCodeKey(userId)) : null

	if (!userId || !maybeAuthCodeFromUserId) {
		return utils.returnError(405, { message: 'Code not found.' })
	}

	/*
	2. Ensure that the auth code is correct.
	*/

	if (authCode !== maybeAuthCodeFromUserId) {
		// A code stops working after a few wrong tries, so that it cannot be guessed.
		await recordWrongAuthCode(env, userId)
		return utils.returnError(405, { message: 'No match.' })
	}

	/*
	3. Delete the code to ensure it cannot be used again.
	- This happens in the background, since we don't need this to block the response.
	*/

	ctx.waitUntil(clearAuthCode(env, userId))

	/*
	4. Get the user's KV entry and update as needed
	*/

	const userJson = await env.Users.get(kvKeyPrefix.Users + userId)
	const user = userJson ? JSON.parse(userJson) : {}

	// update user
	ctx.waitUntil(
		env.Users.put(
			kvKeyPrefix.Users + userId,
			JSON.stringify({
				lastAuthenticatedAt: timestamp,
				...user,
			}),
		),
	)

	/*
	5. Create an entry in the Session store (in the background, no need to wait for this)
	*/

	const authSessionString = JSON.stringify({
		userId: userId,
		createdAt: timestamp,
	} satisfies utils.AuthSession)

	ctx.waitUntil(env.AuthSessionsByUserId.put(kvKeyPrefix.AuthSessionsByUserId + userId, authSessionString))

	/*
	6. Create cookies and return the response
	*/

	const date10YearsFromNow = new Date(new Date().setFullYear(new Date().getFullYear() + 10))

	// Note: For CF Workers to set/delete multiple cookies, they have to be appended manually
	const headers = new Headers()

	headers.append(
		'Set-Cookie',
		`${utils.authSessionCookieName}=${authSessionString}; Expires=${date10YearsFromNow.toUTCString()}; SameSite=None; Secure; Path=/; HttpOnly;`,
	)

	return new Response(
		JSON.stringify({
			message: 'Success.',
		}),
		{
			headers,
			status: 200,
		},
	)
}
