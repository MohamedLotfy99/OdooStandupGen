import { afterEach, describe, expect, it, vi } from 'vitest'
import { isPrivateIp } from './_guard.js'
import { POST } from './odoo'

function req(body: unknown): Request {
  return new Request('http://localhost/api/odoo', { method: 'POST', body: JSON.stringify(body) })
}

afterEach(() => vi.unstubAllGlobals())

describe('isPrivateIp', () => {
  it.each(['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1'])(
    'blocks %s',
    (ip) => expect(isPrivateIp(ip)).toBe(true)
  )
  it.each(['8.8.8.8', '172.32.0.1', '2606:4700:4700::1111'])('allows %s', (ip) => expect(isPrivateIp(ip)).toBe(false))
})

describe('POST /api/odoo', () => {
  it('rejects non-https and private targets', async () => {
    for (const url of ['http://example.com', 'https://127.0.0.1', 'https://localhost:8069', 'https://169.254.169.254']) {
      const res = await POST(req({ url, service: 'common', method: 'authenticate', args: [] }))
      expect(res.status).toBe(400)
    }
  })

  it('rejects calls outside the allowlist', async () => {
    const res = await POST(req({ url: 'https://8.8.8.8', service: 'object', method: 'unlink', args: [] }))
    expect(res.status).toBe(400)
  })

  it('forwards an allowed call to <origin>/jsonrpc and relays the result', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: 7 })))
    vi.stubGlobal('fetch', fetchMock)

    const res = await POST(req({ url: 'https://8.8.8.8/some/path', service: 'common', method: 'authenticate', args: ['db', 'u', 'p', {}] }))

    expect(fetchMock.mock.calls[0][0]).toBe('https://8.8.8.8/jsonrpc')
    expect((await res.json()).result).toBe(7)
  })

  it('refuses non-JSON-RPC upstream replies', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>hi</html>')))
    const res = await POST(req({ url: 'https://8.8.8.8', service: 'common', method: 'authenticate', args: [] }))
    expect(res.status).toBe(502)
  })
})
