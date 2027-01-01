/** استخراج معرّف فيديو تيك توك من رابط المشاركة الكامل أو الرابط المضمّن */
export function tiktokId(input: unknown): string | null {
  const value = typeof input === 'string' ? input.trim() : ''
  if (!value) return null
  if (/^\d{6,25}$/.test(value)) return value
  const patterns = [
    /tiktok\.com\/@[^/?#]+\/video\/(\d{6,25})/,
    /tiktok\.com\/v\/(\d{6,25})/,
    /tiktok\.com\/player\/v\d+\/(\d{6,25})/,
    /tiktok\.com\/embed\/v\d+\/(\d{6,25})/,
  ]
  for (const pattern of patterns) {
    const match = value.match(pattern)
    if (match) return match[1]
  }
  return null
}

const shortCache = new Map<string, string | null>()

/** الرابط المختصر (vm.tiktok.com أو tiktok.com/t/) يُحوَّل بتتبّع التحويل إلى رابط الفيديو الكامل */
export async function resolveTiktokShortLink(input: unknown): Promise<string | null> {
  const value = typeof input === 'string' ? input.trim() : ''
  if (!value || !/^https?:\/\/(?:[a-z0-9-]+\.)?tiktok\.com\//i.test(value)) return null
  if (tiktokId(value)) return value
  if (shortCache.has(value)) return shortCache.get(value) ?? null

  let current = value
  let resolved: string | null = null
  for (let hop = 0; hop < 3; hop++) {
    try {
      const res = await fetch(current, {
        method: 'HEAD',
        redirect: 'manual',
        headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1' },
        signal: AbortSignal.timeout(3000),
      })
      const location = res.headers.get('location')
      if (!location) break
      current = new URL(location, current).toString()
      if (tiktokId(current)) {
        resolved = current
        break
      }
    } catch {
      break
    }
  }
  shortCache.set(value, resolved)
  return resolved
}
