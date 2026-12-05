import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'
import { handleServerRoute } from '@src/server/router'

export const prerender = false

// Every `/pb-jam/*` request (the analytics proxy) is answered by the plain Worker code in `src/server`.
export const ALL: APIRoute = ({ request, locals }) => handleServerRoute(request, env, locals.cfContext)
