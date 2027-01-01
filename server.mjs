import http from 'node:http'

// منع خادم Astro المستقل من بدء الاستماع تلقائياً عند الاستيراد (نغلّفه بخادمنا).
process.env.ASTRO_NODE_AUTOSTART = 'disabled'
const { handler } = await import('./dist/server/entry.mjs')

const HOST = process.env.HOST || '0.0.0.0'
const PORT = Number(process.env.PORT || 80)

const YEAR = 31536000
const MONTH = 2592000

/**
 * سياسة كاش للملفات الثابتة التي يقدّمها خادم Astro (نفس سياسة lbeeb.net):
 * /_astro والخطوط → سنة immutable، والأيقونة والشعار → شهر،
 * وصور /_image وملفات الوسائط (معرّفاتها ULID ثابتة) → شهر.
 */
function cachePolicy(urlPath) {
  if (urlPath.startsWith('/_astro/') || urlPath.startsWith('/fonts/')) return `public, max-age=${YEAR}, immutable`
  if (urlPath === '/favicon.png' || urlPath === '/favicon.svg' || urlPath === '/logo.png' || urlPath === '/logo-300.png' || urlPath === '/logo-150.png' || urlPath === '/logo-150.webp' || urlPath === '/logo-300.webp') return `public, max-age=${MONTH}`
  if (urlPath === '/_image' || urlPath.startsWith('/_emdash/api/media/file/')) return `public, max-age=${MONTH}`
  return ''
}

/** يفرض cache-control على كائن/مصفوفة ترويسات (writeHead قد يتجاوز setHeader). */
function forceCacheControl(headers, policy) {
  if (Array.isArray(headers)) {
    const out = headers.filter((item, index) => !(index % 2 === 0 && String(item).toLowerCase() === 'cache-control'))
    out.push('cache-control', policy)
    return out
  }
  const out = { ...(headers || {}) }
  for (const key of Object.keys(out)) {
    if (key.toLowerCase() === 'cache-control') delete out[key]
  }
  out['cache-control'] = policy
  return out
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0]
  const policy = cachePolicy(urlPath)
  if (policy) {
    const origSetHeader = res.setHeader.bind(res)
    const origWriteHead = res.writeHead.bind(res)
    res.setHeader = (name, value) => {
      if (String(name).toLowerCase() === 'cache-control') return origSetHeader(name, policy)
      return origSetHeader(name, value)
    }
    res.writeHead = (statusCode, statusMessage, headers) => {
      let message = statusMessage
      let extra = headers
      if (typeof statusMessage === 'object' && statusMessage !== null) {
        extra = statusMessage
        message = undefined
      }
      const forced = forceCacheControl(extra, policy)
      return message === undefined ? origWriteHead(statusCode, forced) : origWriteHead(statusCode, message, forced)
    }
  }
  handler(req, res)
})

server.listen(PORT, HOST, () => {
  console.log(`[emdash] listening on http://${HOST}:${PORT}`)
})
