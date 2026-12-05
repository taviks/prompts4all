import { kvKeyPrefix } from '../../constants'
import type { Handler } from '../router'
import * as utils from '../utils'

export const getPrompt: Handler = async (request, env) => {
	const { searchParams } = new URL(request.url)
	const promptId = searchParams.get('promptId')

	if (!promptId) {
		return utils.returnErrorIfMissingRequiredParams()
	}

	/*

	Get Prompt with metadata

	*/

	const maybeExistingPromptResp = await env.Prompts.getWithMetadata(kvKeyPrefix.Prompts + promptId)

	if (!maybeExistingPromptResp) {
		return utils.returnError(404)
	}

	/*

	Return successful response

	*/

	return new Response(JSON.stringify({ prompt: maybeExistingPromptResp }), {
		status: 200,
	})
}
