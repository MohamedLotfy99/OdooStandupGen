import { assertPublicHttpsUrl } from './_guard.js'

/** Only the two Odoo RPC calls this app needs; everything else is rejected. */
const ALLOWED: Record<string, string> = { common: 'authenticate', object: 'execute_kw' }
const MAX_BODY_BYTES = 100_000

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status })
}

const fail = (message: string, status: number): Response => json({ error: { code: status, message } }, status)

/**
 * Same-origin proxy for Odoo's /jsonrpc, which browsers can't call directly (no CORS).
 * Stateless: the Odoo URL and credentials arrive with each request and are never logged or stored.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    return await handle(request)
  } catch (err) {
    console.error('odoo proxy failed:', err instanceof Error ? err.message : err)
    return fail('Proxy error.', 500)
  }
}

async function handle(request: Request): Promise<Response> {
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) return fail('Request too large.', 413)

  let payload: { url?: unknown; service?: unknown; method?: unknown; args?: unknown }
  try {
    payload = JSON.parse(text)
  } catch {
    return fail('Invalid JSON body.', 400)
  }

  const { url, service, method, args } = payload
  if (typeof url !== 'string' || typeof service !== 'string' || typeof method !== 'string' || !Array.isArray(args)) {
    return fail('Expected { url, service, method, args }.', 400)
  }
  if (ALLOWED[service] !== method) return fail('Unsupported Odoo call.', 400)

  let origin: string
  try {
    origin = await assertPublicHttpsUrl(url)
  } catch (err) {
    return fail(err instanceof Error ? err.message : 'Invalid Odoo URL.', 400)
  }

  let upstream: Response
  try {
    upstream = await fetch(`${origin}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'call', params: { service, method, args }, id: 1 }),
      redirect: 'manual',
      signal: AbortSignal.timeout(25_000)
    })
  } catch {
    return fail('Could not reach the Odoo server.', 502)
  }

  // Only relay well-formed JSON-RPC replies, so this can't be used as a generic fetch relay.
  let data: { result?: unknown; error?: unknown }
  try {
    data = await upstream.json()
  } catch {
    return fail(`Odoo returned an unexpected response (HTTP ${upstream.status}).`, 502)
  }
  if (!data || typeof data !== 'object' || !('result' in data || 'error' in data)) {
    return fail('Odoo returned an unexpected response.', 502)
  }
  return json({ result: data.result, error: data.error })
}
