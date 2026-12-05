const FROM = { email: 'hello@prompts4all.com', name: 'Prompts4All' }

/**
 * Sends a plain-text email with Cloudflare Email Service. Returns false (and logs the error code)
 * when the message was not accepted.
 */
async function send(env: Env, to: string, subject: string, text: string): Promise<boolean> {
	try {
		await env.EMAIL.send({ to, from: FROM, subject, text })
		return true
	} catch (err) {
		const code = (err as { code?: string }).code ?? (err instanceof Error ? err.message : 'unknown')
		console.error('email failed', code)
		return false
	}
}

export function sendAuthCode(env: Env, to: string, authCode: string, validInMinutes: number) {
	return send(
		env,
		to,
		`🔑 Prompts4All - Your secure access code is ${authCode}`,
		`\n\nYour secure access code is:\n\n${authCode}\n\nFor security reasons, this will only work for the next ${validInMinutes} minutes. \n\n---\n\nDidn't make this request? You can safely delete this email.\n\nSent to ${to}`,
	)
}
