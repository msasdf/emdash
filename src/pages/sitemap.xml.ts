import type { APIRoute } from 'astro'
import { getEmDashCollection } from 'emdash'
import { siteOrigin } from '../lib/site'

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url.origin)
  const paths: string[] = ['/']
  try {
    const { entries } = await getEmDashCollection('pages', { limit: 100 })
    for (const entry of entries) {
      const slug = entry.data?.id ? String((entry as unknown as { slug?: string }).slug ?? '') : ''
      const safeSlug = slug || String((entry as unknown as { data: { slug?: string } }).data.slug ?? '')
      if (!safeSlug || safeSlug === 'home') continue
      paths.push(`/${safeSlug}/`)
    }
  } catch {
    // تجاهل: تُنشر الـsitemap بالصفحة الرئيسية فقط
  }
  const rows = paths.map((item) => `  <url><loc>${origin}${item}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
