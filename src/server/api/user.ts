import { kvKeyPrefix } from '../../constants'
import type { Handler } from '../router'
import { createSession, getAuthSession } from '../sessions'
import * as utils from '../utils'

export const getUser: Handler = async (request, env) => {
	const session = await getAuthSession(request, env)
	if (!session) return utils.returnNotSignedIn()

	const userResp = await env.Users.get(kvKeyPrefix.Users + session.userId)

	if (!userResp) {
		return utils.returnError(404, { message: 'No user found' })
	}

	const headers = new Headers()

	// Each page load of a signed-in visitor starts here, so this is where an old cookie is replaced.
	if (session.isLegacy) {
		headers.set('Set-Cookie', await createSession(env, session.userId))
	}

	return new Response(userResp, {
		headers,
		status: 200,
	})
}
