export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown>;
}

export function buildCanonicalUrl(baseUrl: string, path: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath === '/' ? '' : cleanPath}`;
}

export function buildOrganizationJsonLd(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Stemfield Eduventures Private Limited',
    url: buildCanonicalUrl(baseUrl, '/'),
    logo: buildCanonicalUrl(baseUrl, '/brand/stemfield-mark.png'),
    image: buildCanonicalUrl(baseUrl, '/brand/og-image.jpg'),
    description:
      'Corporate educational venture exploring STEM laboratories, institutional partnerships, and experiential learning ecosystems.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Jabalpur',
      addressRegion: 'Madhya Pradesh',
      addressCountry: 'IN',
    },
  };
}

export function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSeoHeadTags(
  meta: RouteSeoMeta,
  baseUrl: string,
  forceNoIndex: boolean
): string {
  const canonicalUrl = buildCanonicalUrl(baseUrl, meta.canonicalPath);
  const ogImageUrl = buildCanonicalUrl(baseUrl, meta.ogImage || '/brand/og-image.jpg');
  const titleEsc = escapeHtmlAttr(meta.title);
  const descEsc = escapeHtmlAttr(meta.description);
  const ogImageEsc = escapeHtmlAttr(ogImageUrl);
  const robots = meta.noindex || forceNoIndex ? 'noindex, nofollow' : 'index, follow';

  const parts = [
    `<title>${titleEsc}</title>`,
    `<meta name="description" content="${descEsc}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:title" content="${titleEsc}" />`,
    `<meta property="og:description" content="${descEsc}" />`,
    `<meta property="og:type" content="${meta.ogType ?? 'website'}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${ogImageEsc}" />`,
    `<meta property="og:site_name" content="Stemfield Eduventures" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${titleEsc}" />`,
    `<meta name="twitter:description" content="${descEsc}" />`,
    `<meta name="twitter:image" content="${ogImageEsc}" />`,
  ];

  if (meta.structuredData) {
    const safeJson = JSON.stringify(meta.structuredData).replace(/</g, '\\u003c');
    parts.push(`<script type="application/ld+json">${safeJson}</script>`);
  }

  return parts.join('\n    ');
}
