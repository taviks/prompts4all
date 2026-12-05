import { kvKeyPrefix } from '../constants'

/** How long a sign-in code works. */
export const authCodeValidInMinutes = 15

/** After this many wrong codes the code stops working and the visitor must request a new one. */
export const maxWrongCodeAttempts = 5

/** At most one sign-in email per account in this many seconds (60 is the shortest KV expiry). */
const secondsBetweenAuthEmails = 60

// These records are in the AuthCodesByUserId store, next to the codes.
const wrongAttemptsKey = (userId: string) => 'authCodeWrongAttempts_' + userId
const emailSentKey = (userId: string) => 'authCodeEmailSent_' + userId

export const authCodeKey = (userId: string) => kvKeyPrefix.AuthCodesByUserId + userId

export async function wasAuthEmailSentRecently(env: Env, userId: string) {
	return (await env.AuthCodesByUserId.get(emailSentKey(userId))) !== null
}

export function recordAuthEmailSent(env: Env, userId: string) {
	return env.AuthCodesByUserId.put(emailSentKey(userId), '1', { expirationTtl: secondsBetweenAuthEmails })
}

/**
 * Counts one wrong code. When the limit is reached, the code is deleted.
 */
export async function recordWrongAuthCode(env: Env, userId: string) {
	const attempts = Number((await env.AuthCodesByUserId.get(wrongAttemptsKey(userId))) ?? 0) + 1

	if (attempts >= maxWrongCodeAttempts) {
		await Promise.all([
			env.AuthCodesByUserId.delete(authCodeKey(userId)),
			env.AuthCodesByUserId.delete(wrongAttemptsKey(userId)),
		])
	} else {
		await env.AuthCodesByUserId.put(wrongAttemptsKey(userId), String(attempts), {
			expirationTtl: authCodeValidInMinutes * 60,
		})
	}
}

export function clearAuthCode(env: Env, userId: string) {
	return Promise.all([
		env.AuthCodesByUserId.delete(authCodeKey(userId)),
		env.AuthCodesByUserId.delete(wrongAttemptsKey(userId)),
	])
}
