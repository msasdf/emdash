import type { APIRoute } from 'astro'
import { siteOrigin } from '../lib/site'

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url.origin)
  const body = `User-agent: *\nAllow: /\nDisallow: /_emdash/\n\nSitemap: ${origin}/sitemap.xml\n`
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300',
    },
  })
}
