import { getEmDashEntry, getSiteSettings } from 'emdash'

export interface NavItem {
  label: string
  url: string
  target?: string
}

export interface SiteSettings {
  site_name: string
  tagline: string
  description: string
  logo: { url: string; alt: string }
  favicon: { url: string }
  og_image: { url: string }
  nav: NavItem[]
  footer_links: NavItem[]
  social: { network: string; url: string }[]
  footer_text: string
  phone: string
  email: string
  whatsapp: string
  address: string
  copyright: string
  announcement: { enabled: boolean; text: string; link_label: string; link_url: string }
  app_links: { play_store: string; app_store: string }
}

function list<T = Record<string, unknown>>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

function navList(value: unknown): NavItem[] {
  return list<Record<string, unknown>>(value)
    .map((row) => ({
      label: String(row.label ?? row.title ?? ''),
      url: String(row.url ?? row.link ?? ''),
      target: row.target ? String(row.target) : undefined,
    }))
    .filter((item) => item.label && item.url)
}

export function siteOrigin(fallback = ''): string {
  return (process.env.EMDASH_SITE_URL || fallback || '').replace(/\/$/, '')
}

export async function loadSite(): Promise<SiteSettings> {
  let base: Record<string, unknown> = {}
  try {
    base = ((await getSiteSettings()) as Record<string, unknown>) ?? {}
  } catch {
    base = {}
  }

  let data: Record<string, unknown> = {}
  try {
    const { entry } = await getEmDashEntry('site_settings', 'main')
    data = (entry?.data as Record<string, unknown>) ?? {}
  } catch {
    data = {}
  }

  const siteName = String(base.title ?? '') || String(data.site_name ?? '') || 'شبكة لبيب العقارية'
  const tagline = String(base.tagline ?? '') || String(data.tagline ?? '') || ''

  return {
    site_name: siteName,
    tagline,
    description: String(data.description ?? '') || tagline,
    logo: { url: '/logo.png', alt: siteName },
    favicon: { url: '/favicon.png' },
    og_image: { url: '/og.png' },
    nav: navList(data.nav),
    footer_links: navList(data.footer_links),
    social: list<Record<string, unknown>>(data.social)
      .map((row) => ({ network: String(row.network ?? ''), url: String(row.url ?? '') }))
      .filter((row) => row.url),
    footer_text: String(data.footer_text ?? ''),
    phone: String(data.phone ?? ''),
    email: String(data.email ?? ''),
    whatsapp: String(data.whatsapp ?? ''),
    address: String(data.address ?? ''),
    copyright: String(data.copyright ?? ''),
    announcement: {
      enabled: Boolean(data.announcement_enabled),
      text: String(data.announcement_text ?? ''),
      link_label: String(data.announcement_label ?? ''),
      link_url: String(data.announcement_url ?? ''),
    },
    app_links: {
      play_store: String(data.app_play_store ?? ''),
      app_store: String(data.app_app_store ?? ''),
    },
  }
}
