import { kvKeyPrefix } from '../../constants'
import type { Handler } from '../router'
import { getAuthSession } from '../sessions'
import * as utils from '../utils'

type PromptMetadata = { reactions?: Record<string, number> }

export const handlePromptReaction: Handler = async (request, env) => {
	const { searchParams } = new URL(request.url)
	const promptId = searchParams.get('promptId')
	const reactionType = searchParams.get('type')

	if (!promptId || !reactionType) {
		return utils.returnErrorIfMissingRequiredParams()
	}

	const session = await getAuthSession(request, env)
	if (!session) return utils.returnNotSignedIn()

	const { userId } = session
	const userResp = await env.Users.get(kvKeyPrefix.Users + userId)

	if (!userResp) {
		return utils.returnError(405, { message: 'No user found.' })
	}

	const user = JSON.parse(userResp)

	/*

	Prepare Update for User

	*/

	if (!user.reactions) {
		user.reactions = {}
	}

	if (!user.reactions[reactionType]) {
		user.reactions[reactionType] = []
	}

	const userAlreadyMadeThisReactionToThisPrompt = user.reactions[reactionType].includes(promptId)

	if (userAlreadyMadeThisReactionToThisPrompt) {
		user.reactions[reactionType] = user.reactions[reactionType].filter((item: string) => item !== promptId)
	} else {
		user.reactions[reactionType].push(promptId)
	}

	/*

	Prepare Update for Prompt

	*/

	let promptMetadataForUpdate: PromptMetadata

	const maybeExistingPrompt = await env.Prompts.getWithMetadata<PromptMetadata>(kvKeyPrefix.Prompts + promptId)

	if (maybeExistingPrompt && maybeExistingPrompt.metadata) {
		if (!maybeExistingPrompt.metadata.reactions) {
			maybeExistingPrompt.metadata.reactions = {}
		}

		maybeExistingPrompt.metadata.reactions[reactionType] = userAlreadyMadeThisReactionToThisPrompt
			? maybeExistingPrompt.metadata.reactions[reactionType] - 1
			: maybeExistingPrompt.metadata.reactions[reactionType] + 1

		promptMetadataForUpdate = maybeExistingPrompt.metadata
	} else {
		promptMetadataForUpdate = { reactions: { [reactionType]: 1 } }
	}

	/*

	Perform updates
	&
	Return successful response

	*/

	await Promise.all([
		env.Users.put(kvKeyPrefix.Users + userId, JSON.stringify(user)),
		env.Prompts.put(kvKeyPrefix.Prompts + promptId, '', {
			metadata: promptMetadataForUpdate,
		}),
	])

	return new Response(
		JSON.stringify({ status: 'success', user, prompt: { value: '', metadata: promptMetadataForUpdate } }),
		{
			status: 200,
		},
	)
}
