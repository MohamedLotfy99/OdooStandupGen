import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

/** True for loopback, private, link-local, CGNAT, multicast and other non-public addresses. */
export function isPrivateIp(ip: string): boolean {
  const lower = ip.toLowerCase()
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (mapped) return isPrivateIp(mapped[1])

  if (isIP(lower) === 4) {
    const [a, b] = lower.split('.').map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    )
  }

  // IPv6: loopback/unspecified, unique-local fc00::/7, link-local fe80::/10, multicast ff00::/8.
  return lower === '::1' || lower === '::' || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower) || lower.startsWith('ff')
}

/**
 * Validates a user-supplied Odoo base URL and returns the normalised origin.
 * Throws if it is not a plain public https host (SSRF guard).
 *
 * ponytail: DNS is resolved here and again by fetch(), so a rebinding attacker could slip
 * through; pin the resolved IP via a custom dispatcher if this proxy ever needs hardening.
 */
export async function assertPublicHttpsUrl(raw: string): Promise<string> {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error('Invalid Odoo URL.')
  }
  if (url.protocol !== 'https:') throw new Error('Odoo URL must use https.')
  if (url.username || url.password) throw new Error('Odoo URL must not contain credentials.')
  if (url.port && url.port !== '443') throw new Error('Odoo URL must use the default https port.')

  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address)
  if (addresses.length === 0 || addresses.some(isPrivateIp)) {
    throw new Error('Odoo URL must point to a public host.')
  }
  return url.origin
}
