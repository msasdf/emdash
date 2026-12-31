import type { APIRoute } from 'astro'
import { getEmDashCollection, getTaxonomyTermsWithCacheHint } from 'emdash'
import { siteOrigin } from '../lib/site'

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url.origin)
  const paths: string[] = ['/', '/posts']
  try {
    const { entries } = await getEmDashCollection('pages', { limit: 100 })
    for (const entry of entries) {
      const slug = String(entry.id ?? entry.data?.slug ?? '')
      if (!slug || slug === 'home') continue
      paths.push(`/${slug}/`)
    }
  } catch {
    // صفحات فقط
  }
  try {
    const { entries } = await getEmDashCollection('posts', { limit: 200, orderBy: { published_at: 'desc' } })
    for (const entry of entries) {
      const slug = String(entry.id ?? entry.data?.slug ?? '')
      if (slug) paths.push(`/posts/${slug}/`)
    }
  } catch {
    // بلا مقالات
  }
  try {
    const terms = await getTaxonomyTermsWithCacheHint('category', { includeCounts: false })
    for (const term of (terms.data ?? []) as { slug?: string }[]) {
      if (term.slug) paths.push(`/category/${term.slug}/`)
    }
  } catch {
    // بلا تصنيفات
  }
  const unique = [...new Set(paths)]
  const rows = unique.map((item) => `  <url><loc>${origin}${item}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
