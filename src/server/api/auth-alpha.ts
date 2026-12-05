import { customAlphabet } from 'nanoid'
import { kvKeyPrefix } from '../../constants'
import {
	authCodeKey,
	authCodeValidInMinutes,
	recordAuthEmailSent,
	wasAuthEmailSentRecently,
} from '../auth-codes'
import { sendAuthCode } from '../email'
import type { Handler } from '../router'
import * as utils from '../utils'

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz', 13)

export const requestAuthCode: Handler = async (request, env) => {
	const { searchParams } = new URL(request.url)
	const email = searchParams.get('email')

	if (!email) {
		return utils.returnErrorIfMissingRequiredParams()
	}

	if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
		return utils.returnError(422, { message: 'That is not an email address.' })
	}

	if (await utils.limited(env, request, 'auth-request')) {
		return utils.returnTooManyRequests()
	}

	/*
	Step 1. Check for existing user
		- If user exists, do not create a new one.
		- If user does NOT exist, create a new one.
	*/

	let userId: string

	const maybeExistingUserId = await env.UserIdsByEmail.get(kvKeyPrefix.UserIdsByEmail + email)

	if (maybeExistingUserId) {
		userId = maybeExistingUserId
	} else {
		userId = nanoid()

		await env.Users.put(
			kvKeyPrefix.Users + userId,
			JSON.stringify({
				id: userId,
				email: email,
				createdAt: Date.now(),
			}),
		)

		await env.UserIdsByEmail.put(kvKeyPrefix.UserIdsByEmail + email, userId)
	}

	// One sign-in email per account per minute, so that this endpoint cannot be used to flood a mailbox.
	if (await wasAuthEmailSentRecently(env, userId)) {
		return utils.returnTooManyRequests()
	}

	/*
	2. Create auth code and save it to KV store

	Note: If an existing auth code exists for this user, this will update its TTL value (it will not recreate it).
			The thinking here is that it's a preferrable UX, since this ensures that even old auth codes that are still
			valid and have not yet been used will still work.
	*/

	let maybeExistingUserAuthCode: string | null = null
	if (maybeExistingUserId) {
		maybeExistingUserAuthCode = await env.AuthCodesByUserId.get(authCodeKey(maybeExistingUserId))
	}

	const authCode = maybeExistingUserAuthCode || utils.getSecureRandomInt(100000, 999999).toString()

	await env.AuthCodesByUserId.put(
		authCodeKey(userId),
		// Note: If we need to store any info about this, maybe the meta feature is the best for it?
		authCode,
		// Note: `expirationTtl` is in seconds.
		{ expirationTtl: authCodeValidInMinutes * 60 },
	)

	/*
	3. Send email with auth code
	*/

	if (utils.isLocal(request)) {
		// No email is sent in local development. Read the code from the terminal.
		console.log(`[local] auth code for ${email}: ${authCode}`)
	} else {
		const sent = await sendAuthCode(env, email, authCode, authCodeValidInMinutes)

		if (!sent) {
			// Do not tell the visitor that a code is on its way when the message was not accepted.
			return utils.returnError(502, { message: 'Could not send the auth email.' })
		}
	}

	await recordAuthEmailSent(env, userId)

	/*
	Return successful response
	*/

	return new Response(JSON.stringify({ status: 'success', message: `Sent auth email` }), {
		status: 200,
	})
}
