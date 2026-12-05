import type { APIRoute } from 'astro'
import { safeTruncate, getPromptText } from '@src/utils.ts'
import { getCollection } from 'astro:content'

const prompts = await getCollection('prompt')

export const GET: APIRoute = () => {
	return Response.json(
		prompts.map((prompt) => {
			return {
				slug: prompt.id,
				data: {
					category: prompt.data.category,
					dateAdded: prompt.data.dateAdded,
					id: prompt.data.id,
					title: prompt.data.title,
					truncated: safeTruncate(getPromptText(prompt), 160),
				},
			}
		}),
	)
}
