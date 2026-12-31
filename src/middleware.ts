import { defineMiddleware } from 'astro:middleware'
import { gzip } from 'node:zlib'
import { promisify } from 'node:util'

const gzipAsync = promisify(gzip)

// أنواع المحتوى القابلة للضغط (HTML/CSS/JS/JSON/XML/SVG).
const COMPRESSIBLE = /^(?:text\/|application\/(?:json|javascript|xml|rss\+xml)|image\/svg\+xml)/i
const MIN_BYTES = 1024
const NO_BODY_STATUS = new Set([101, 204, 205, 304])

/** ضغط gzip لردود الصفحات والـendpoints النصية عندما يدعم المتصفح — مثل موقع lbeeb.net. */
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname
  // مسارات لوحة التحكم وAPI الداخلي لا نضغطها حتى لا نتدخل في استجاباتها.
  if (path.startsWith('/_emdash/')) return next()
  const response = await next()
  if (context.request.method === 'HEAD' || NO_BODY_STATUS.has(response.status)) return response
  const type = response.headers.get('content-type') || ''
  const accept = context.request.headers.get('accept-encoding') || ''
  if (!COMPRESSIBLE.test(type) || !/\bgzip\b/i.test(accept) || response.headers.get('content-encoding')) {
    return response
  }
  const body = Buffer.from(await response.arrayBuffer())
  const headers = new Headers(response.headers)
  if (body.byteLength < MIN_BYTES) {
    return new Response(body.byteLength ? body : null, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }
  const compressed = await gzipAsync(body, { level: 6 })
  headers.set('Content-Encoding', 'gzip')
  headers.append('Vary', 'Accept-Encoding')
  headers.delete('content-length')
  return new Response(compressed, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
})
