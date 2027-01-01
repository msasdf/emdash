import type { APIRoute } from 'astro'
import { getEmDashCollection, getTaxonomyTermsWithCacheHint } from 'emdash'
import { siteOrigin } from '../lib/site'

// آخر تعديل لأي مدخل: أحدث تاريخ صالح من updatedAt/publishedAt (في الجذر أو داخل data).
function entryLastmod(entry: unknown, keys: string[]): string {
  const root = (entry ?? {}) as Record<string, unknown>
  const data = (root.data ?? {}) as Record<string, unknown>
  for (const key of keys) {
    for (const source of [root, data]) {
      const value = source[key]
      if (!value) continue
      const date = new Date(String(value))
      if (!Number.isNaN(date.getTime())) return date.toISOString()
    }
  }
  return ''
}

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url.origin)
  const paths = new Map<string, string>([['/', ''], ['/posts/', '']])
  try {
    const { entries } = await getEmDashCollection('pages', { limit: 100 })
    for (const entry of entries as unknown[]) {
      const item = entry as { id?: unknown; data?: { slug?: unknown } }
      const slug = String(item.id ?? item.data?.slug ?? '')
      if (!slug || slug === 'home') continue
      paths.set(`/${slug}/`, entryLastmod(entry, ['updatedAt', 'updated_at', 'publishedAt', 'published_at']))
    }
  } catch {
    // صفحات فقط
  }
  try {
    const { entries } = await getEmDashCollection('posts', { limit: 200, orderBy: { published_at: 'desc' } })
    for (const entry of entries as unknown[]) {
      const item = entry as { id?: unknown; data?: { slug?: unknown } }
      const slug = String(item.id ?? item.data?.slug ?? '')
      if (slug) paths.set(`/posts/${slug}/`, entryLastmod(entry, ['updatedAt', 'updated_at', 'publishedAt', 'published_at']))
    }
  } catch {
    // بلا مقالات
  }
  try {
    const terms = await getTaxonomyTermsWithCacheHint('category', { includeCounts: false })
    for (const term of (terms.data ?? []) as { slug?: string }[]) {
      if (term.slug) paths.set(`/category/${term.slug}/`, '')
    }
  } catch {
    // بلا تصنيفات
  }
  const rows = [...paths].map(([item, lastmod]) =>
    lastmod
      ? `  <url><loc>${origin}${item}</loc><lastmod>${lastmod}</lastmod></url>`
      : `  <url><loc>${origin}${item}</loc></url>`,
  )
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
