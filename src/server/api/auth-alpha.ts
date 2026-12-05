import {
	authCodeValidInMinutes,
	emailKeyFor,
	getAuthCode,
	recordAuthEmailSent,
	saveAuthCode,
	wasAuthEmailSentRecently,
} from '../auth-codes'
import { sendAuthCode } from '../email'
import type { Handler } from '../router'
import * as utils from '../utils'

/**
 * Sign-in step 1: sends a code to the email address.
 *
 * This step does not look at accounts and does not make one. The reply is thus the same for an address
 * with an account and an address without one. The account is made in step 2 (`auth-omega`).
 */
export const requestAuthCode: Handler = async (request, env) => {
	const { searchParams } = new URL(request.url)
	const email = searchParams.get('email')

	if (!email) {
		return utils.returnErrorIfMissingRequiredParams()
	}

	// 254 characters is the longest address that mail servers accept.
	if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
		return utils.returnError(422, { message: 'That is not an email address.' })
	}

	if (await utils.limited(env, request, 'auth-request')) {
		return utils.returnTooManyRequests()
	}

	const emailKey = await emailKeyFor(email)

	// One sign-in email per address per minute, so that this endpoint cannot be used to flood a mailbox.
	if (await wasAuthEmailSentRecently(env, emailKey)) {
		return utils.returnTooManyRequests()
	}

	/*
	1. Create the code and save it

	Note: If a code for this address is still valid, it is used again and stays valid for longer.
			The thinking here is that it's a preferrable UX, since this ensures that even old auth codes that are still
			valid and have not yet been used will still work.
	*/

	const authCode = (await getAuthCode(env, emailKey)) || utils.getSecureRandomInt(100000, 999999).toString()

	await saveAuthCode(env, emailKey, authCode)

	/*
	2. Send email with auth code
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

	await recordAuthEmailSent(env, emailKey)

	return new Response(JSON.stringify({ status: 'success', message: `Sent auth email` }), {
		status: 200,
	})
}
