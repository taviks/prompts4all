import { kvKeyPrefix } from '../../constants'
import type { Handler } from '../router'
import * as utils from '../utils'

export const getUser: Handler = async (request, env) => {
	const session = utils.getAuthSession(request)
	if (!session) return utils.returnNotSignedIn()

	const userResp = await env.Users.get(kvKeyPrefix.Users + session.userId)

	if (!userResp) {
		return utils.returnError(404, { message: 'No user found' })
	}

	return new Response(userResp, {
		status: 200,
	})
}
