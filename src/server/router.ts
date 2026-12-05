import { returnError } from './utils'
import { requestAuthCode } from './api/auth-alpha'
import { verifyAuthCode } from './api/auth-omega'
import { handlePromptReaction } from './api/handle-prompt-reaction'
import { getPrompt } from './api/prompt'
import { getUser } from './api/user'
import { analyticsProxy } from './analytics-proxy'

export type Handler = (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response>

const apiRoutes: Record<string, Partial<Record<string, Handler>>> = {
	'/api/auth-alpha': { POST: requestAuthCode },
	'/api/auth-omega': { POST: verifyAuthCode },
	'/api/handle-prompt-reaction': { POST: handlePromptReaction },
	'/api/prompt': { GET: getPrompt },
	'/api/user': { GET: getUser },
}

/**
 * Answers `/api/*` and `/pb-jam/*` (see the catch-all endpoints in `src/pages`).
 */
export async function handleServerRoute(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
	const { pathname } = new URL(request.url)

	if (pathname.startsWith('/pb-jam/')) {
		return analyticsProxy(request, env, ctx)
	}

	const route = apiRoutes[pathname]
	if (!route) return returnError(404, { message: 'Not found.' })

	const handler = route[request.method]
	if (!handler) {
		return new Response(null, { status: 405, headers: { Allow: Object.keys(route).join(', ') } })
	}

	try {
		return await handler(request, env, ctx)
	} catch (error) {
		console.error(error)
		return returnError(500, { message: 'Server error.' })
	}
}
