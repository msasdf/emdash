/** Helpers مشتركة لعرض قيم الحقول (نصوص، صور وسائط EmDash، روابط). */

export function str(value: unknown): string {
  if (typeof value === 'string') return value
  if (value === null || value === undefined) return ''
  return String(value)
}

export function truthy(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'yes'
}

export function plain(html: string | undefined | null): string {
  if (!html) return ''
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
}

/** رابط صورة من قيمة حقل image في EmDash (قد تكون مرجع وسائط أو رابطاً نصياً). */
export function mediaUrl(img: unknown): string {
  if (!img) return ''
  if (typeof img === 'string') return img
  if (typeof img !== 'object') return ''
  const image = img as Record<string, unknown>
  if (typeof image.url === 'string' && image.url) return image.url
  if (typeof image.src === 'string' && image.src) return image.src
  const meta = image.meta as Record<string, unknown> | undefined
  const key =
    (typeof meta?.storageKey === 'string' ? meta.storageKey : undefined) ||
    (typeof image.mediaId === 'string' ? image.mediaId : undefined) ||
    (typeof image.id === 'string' ? image.id : undefined)
  return key ? `/_emdash/api/media/file/${key}` : ''
}

export function mediaAlt(img: unknown, fallback = ''): string {
  if (img && typeof img === 'object') {
    const image = img as Record<string, unknown>
    const meta = image.meta as Record<string, unknown> | undefined
    const alt = image.alt ?? meta?.alt
    if (typeof alt === 'string' && alt) return alt
  }
  return fallback
}

export function mediaWidth(img: unknown): number | undefined {
  if (!img || typeof img !== 'object') return undefined
  const image = img as Record<string, unknown>
  const meta = image.meta as Record<string, unknown> | undefined
  const w = image.width ?? meta?.width
  return typeof w === 'number' ? w : undefined
}

export function mediaHeight(img: unknown): number | undefined {
  if (!img || typeof img !== 'object') return undefined
  const image = img as Record<string, unknown>
  const meta = image.meta as Record<string, unknown> | undefined
  const h = image.height ?? meta?.height
  return typeof h === 'number' ? h : undefined
}
