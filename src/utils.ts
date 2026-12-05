import { marked } from 'marked'
import { mangle } from 'marked-mangle'
import { gfmHeadingId } from 'marked-gfm-heading-id'

marked.use(mangle(), gfmHeadingId())

export function wrapLinesInPTags(text: string) {
	const lines = text.trim().split('\n')
	const wrappedLines = lines.map((line) => `<p>${line.trim()}</p>`)
	return wrappedLines.join('\n')
}

export function mdToHtml(md: string): string {
	return marked.parse(md, { async: false })
}

/**
 * Gets the prompt text from a content collection entry.
 * Uses the markdown body when `prompt` is omitted or set to 'body'.
 */
export function getPromptText(entry: { data: { prompt?: string }; body?: string }): string {
	return !entry.data.prompt || entry.data.prompt === 'body' ? (entry.body ?? '') : entry.data.prompt
}

/**
 * Safely truncates a string to a specified length, ensuring that it ends at full words.
 * @param inputText - The input string to be truncated.
 * @param maxLength - The maximum length of the truncated string.
 * @return The safely truncated string.
 */
export function safeTruncate(inputText: string, maxLength: number): string {
	if (typeof inputText !== 'string' || typeof maxLength !== 'number') {
		throw new Error('Invalid input types. Expected a string and a number.')
	}

	if (inputText.length <= maxLength) {
		return inputText
	}

	const truncatedText = inputText.slice(0, maxLength)
	const lastSpaceIndex = truncatedText.lastIndexOf(' ')

	if (lastSpaceIndex === -1) {
		return truncatedText + '...'
	}

	return truncatedText.slice(0, lastSpaceIndex) + '...'
}

export function getPromptWithMetadata(promptId: string) {
	return fetch(`/api/prompt?promptId=${promptId}`, {
		method: 'GET',
	})
		.then(respToJson)
		.then((data) => {
			return data?.prompt
		})
}

export function respToJson(resp: any) {
	if (resp.ok) {
		return resp.json()
	}
}

export function formatTimestamp(dSrc: number): string {
	if (!dSrc) return ''

	const d = new Date(dSrc)

	const args: Intl.DateTimeFormatOptions = { dateStyle: 'long' }

	// Update to hardcode the date to Pacific time (see https://github.com/angular-ui/bootstrap/issues/2628#issuecomment-286082783)
	// const pacificTimezoneOffset = 480
	// d.setMinutes(d.getMinutes() + pacificTimezoneOffset)
	const usersTimezoneOffset = new Date().getTimezoneOffset()
	d.setMinutes(d.getMinutes() + usersTimezoneOffset)

	return new Intl.DateTimeFormat('en-US', args).format(d)
}
