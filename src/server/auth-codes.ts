import { sha256Hex } from './utils'

/** How long a sign-in code works. */
export const authCodeValidInMinutes = 15

/** After this many wrong codes the code stops working and the visitor must request a new one. */
export const maxWrongCodeAttempts = 5

/** At most one sign-in email per address in this many seconds (60 is the shortest KV expiry). */
const secondsBetweenAuthEmails = 60

/*
Sign-in codes are stored by email address, not by account, because a new visitor has no account
until the code is confirmed. The key holds a hash of the address in lower case.

These records are in the AuthCodesByUserId store (the name is from the time when codes were stored by account).
*/

export type EmailKey = string & { readonly __emailKey: unique symbol }

export async function emailKeyFor(email: string): Promise<EmailKey> {
	return (await sha256Hex(email.toLowerCase())) as EmailKey
}

const codeKey = (emailKey: EmailKey) => 'authCodeByEmail_' + emailKey
const wrongAttemptsKey = (emailKey: EmailKey) => 'authCodeWrongAttempts_' + emailKey
const emailSentKey = (emailKey: EmailKey) => 'authCodeEmailSent_' + emailKey

export function getAuthCode(env: Env, emailKey: EmailKey) {
	return env.AuthCodesByUserId.get(codeKey(emailKey))
}

/** Saves the code. If the same code is saved again, this only makes it valid for longer. */
export function saveAuthCode(env: Env, emailKey: EmailKey, authCode: string) {
	return env.AuthCodesByUserId.put(codeKey(emailKey), authCode, { expirationTtl: authCodeValidInMinutes * 60 })
}

export async function wasAuthEmailSentRecently(env: Env, emailKey: EmailKey) {
	return (await env.AuthCodesByUserId.get(emailSentKey(emailKey))) !== null
}

export function recordAuthEmailSent(env: Env, emailKey: EmailKey) {
	return env.AuthCodesByUserId.put(emailSentKey(emailKey), '1', { expirationTtl: secondsBetweenAuthEmails })
}

/**
 * Counts one wrong code. When the limit is reached, the code is deleted.
 */
export async function recordWrongAuthCode(env: Env, emailKey: EmailKey) {
	const attempts = Number((await env.AuthCodesByUserId.get(wrongAttemptsKey(emailKey))) ?? 0) + 1

	if (attempts >= maxWrongCodeAttempts) {
		await clearAuthCode(env, emailKey)
	} else {
		await env.AuthCodesByUserId.put(wrongAttemptsKey(emailKey), String(attempts), {
			expirationTtl: authCodeValidInMinutes * 60,
		})
	}
}

export function clearAuthCode(env: Env, emailKey: EmailKey) {
	return Promise.all([
		env.AuthCodesByUserId.delete(codeKey(emailKey)),
		env.AuthCodesByUserId.delete(wrongAttemptsKey(emailKey)),
	])
}
