/** استخراج معرّف فيديو يوتيوب من رابط عادي أو shorts أو youtu.be أو تضمين */
export function youtubeId(input: unknown): string | null {
  const value = typeof input === 'string' ? input.trim() : ''
  if (!value) return null
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value
  const patterns = [
    /youtube\.com\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/live\/([A-Za-z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = value.match(pattern)
    if (match) return match[1]
  }
  return null
}

/** رابط الصورة المصغّرة الافتراضية من يوتيوب */
export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}
