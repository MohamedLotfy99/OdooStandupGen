import { afterEach, describe, expect, it, vi } from 'vitest'
import { OdooClient } from './client'

function mockFetchOnce(result: unknown, ok = true, status = 200): void {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValueOnce({
      ok,
      status,
      json: async () => ({ result })
    })
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('OdooClient.authenticate', () => {
  it('returns a session when authentication succeeds', async () => {
    mockFetchOnce(7)

    const session = await OdooClient.authenticate('https://example.odoo.com', 'example', 'me@x.com', 'secret')

    expect(session).toEqual({ url: 'https://example.odoo.com', db: 'example', username: 'me@x.com', uid: 7 })
  })

  it('throws when Odoo returns false (bad credentials)', async () => {
    mockFetchOnce(false)

    await expect(OdooClient.authenticate('https://example.odoo.com', 'example', 'me@x.com', 'wrong')).rejects.toThrow(
      /Login failed/
    )
  })

  it('throws on a non-OK HTTP response', async () => {
    mockFetchOnce(null, false, 503)

    await expect(OdooClient.authenticate('https://example.odoo.com', 'example', 'me@x.com', 'secret')).rejects.toThrow(
      /HTTP 503/
    )
  })

  it('surfaces the JSON-RPC error message when present', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ error: { code: 200, message: 'Odoo Server Error', data: { message: 'Access Denied' } } })
      })
    )

    await expect(OdooClient.authenticate('https://example.odoo.com', 'example', 'me@x.com', 'secret')).rejects.toThrow(
      /Access Denied/
    )
  })
})

describe('OdooClient.searchRead', () => {
  it('sends model/method/domain/fields via execute_kw and forwards opts as kwargs', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ result: [{ id: 1 }] })
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new OdooClient('https://example.odoo.com', 'example', 7, 'secret')

    await client.searchRead('account.analytic.line', [['id', '=', 1]], ['id'], { limit: 1 })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/odoo')
    expect(body.url).toBe('https://example.odoo.com')
    expect(body.method).toBe('execute_kw')
    expect(body.args).toEqual([
      'example',
      7,
      'secret',
      'account.analytic.line',
      'search_read',
      [[['id', '=', 1]], ['id']],
      { limit: 1 }
    ])
  })
})
