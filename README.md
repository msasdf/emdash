# EmDash — نسخة شبكة لبيب العقارية

نسخة EmDash (1.8.0) من تصميم ومحتوى ومكوّنات موقع lbeeb.net، منشورة على:

https://cms.lbeeb.xyz

## البنية

- `astro.config.mjs` — Node standalone + SQLite في `./data/emdash.db` + وسائط محلية في `./uploads`.
- `src/layouts/BaseLayout.astro` — الرأس والتذييل وSEO وJSON-LD وGoogle Tag Manager.
- `src/components/` — Header, Footer, Button, Icon, StoreBadges, Blocks و`blocks/*` لكل مكوّن.
- `src/styles/global.css` — تصميم lbeeb.net نفسه (الخطوط والألوان والتخطيط).
- `public/` — الخطوط (Noto Sans Arabic) والشعار والأيقونة وصورة المشاركة.
- `seed/seed.json` — نموذج المحتوى: مجموعتا `pages` و`site_settings`، وتسعة أنواع مكوّنات (hero, features, steps, faq, cta, notice, rich_text, image_text, video)، ومحتوى الصفحات الأربع وإعدادات الموقع.
- `scripts/bootstrap.mjs` — إنشاء أول مدير من `ADMIN_EMAIL` وتفعيل الدخول برابط البريد بلا passkey.
- `docker/entrypoint.sh` — تشغيل الخادم ثم bootstrap ثم `emdash seed` (كلها idempotent).
- `Dockerfile` + `docker-compose.yml` — نشر Dokploy مع وسوم Traefik لنطاق cms.lbeeb.xyz.

## التعديل

- المحتوى والمكوّنات وإعدادات الموقع: من لوحة الإدارة
- https://cms.lbeeb.xyz/_emdash/admin
- التصميم: تعديل ملفات `src/` ثم دفع إلى GitHub وإعادة النشر من Dokploy.
