// src/lib/url.ts
export const withTrailingSlash = (href: string): string => {
  if (!href || /^(https?:|mailto:|tel:)/i.test(href)) return href;

  const hashIdx = href.indexOf('#');
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';
  const beforeHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href;

  const queryIdx = beforeHash.indexOf('?');
  const query = queryIdx >= 0 ? beforeHash.slice(queryIdx) : '';
  const path = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash;

  if (!path || path === '/') return `/${query}${hash}`;
  if (/\.[a-z0-9]+$/i.test(path)) return `${path}${query}${hash}`;

  return `${path.replace(/\/+$/, '')}/${query}${hash}`;
};

export const toCanonicalUrl = (siteOrigin: string, path = '/'): string => {
  const cleanOrigin = siteOrigin.replace(/\/+$/, '');
  const normalizedPath = withTrailingSlash(path.startsWith('/') ? path : `/${path}`);
  return new URL(normalizedPath, cleanOrigin).href;
};

export const normalizePathForCompare = (href: string): string => {
  const clean = String(href || '')
    .split('#')[0]
    .split('?')[0]
    .replace(/\/index\.html$/i, '/')
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '');
  return clean || '/';
};
