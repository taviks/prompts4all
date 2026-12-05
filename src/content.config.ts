import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const promptCollection = defineCollection({
	// The entry id is the file name without its extension, which is also the URL slug.
	loader: glob({ pattern: '*.md', base: './src/content/prompt' }),
	schema: z.object({
		id: z.string(),
		// dateAdded: z.string().datetime(),
		dateAdded: z.string(),
		source: z.string().optional(),
		category: z.string(),
		title: z.string(),
		prompt: z.string().optional(),
	}),
})

export const collections = {
	prompt: promptCollection,
}
