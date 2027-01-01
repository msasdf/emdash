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
