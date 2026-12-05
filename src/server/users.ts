import { customAlphabet } from 'nanoid'
import { kvKeyPrefix } from '../constants'

const createUserId = customAlphabet('abcdefghijklmnopqrstuvwxyz', 13)

/**
 * The id of the account with this email address, or `null`.
 *
 * Old accounts are stored with the address as it was typed. New accounts are stored in lower case.
 * The exact address is tried first, so that an old account is found before a new one is made.
 */
export async function findUserIdByEmail(env: Env, email: string): Promise<string | null> {
	const exact = await env.UserIdsByEmail.get(kvKeyPrefix.UserIdsByEmail + email)
	if (exact) return exact

	const lowerCase = email.toLowerCase()
	return lowerCase === email ? null : env.UserIdsByEmail.get(kvKeyPrefix.UserIdsByEmail + lowerCase)
}

/** Makes an account. Call this only after the visitor proved that the email address is theirs. */
export async function createUser(env: Env, email: string, now: number): Promise<string> {
	const userId = createUserId()
	const lowerCaseEmail = email.toLowerCase()

	await Promise.all([
		env.Users.put(
			kvKeyPrefix.Users + userId,
			JSON.stringify({
				id: userId,
				email: lowerCaseEmail,
				createdAt: now,
				firstAuthenticatedAt: now,
				lastAuthenticatedAt: now,
			}),
		),
		env.UserIdsByEmail.put(kvKeyPrefix.UserIdsByEmail + lowerCaseEmail, userId),
	])

	return userId
}
