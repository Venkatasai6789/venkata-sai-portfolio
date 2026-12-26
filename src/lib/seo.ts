import { PORTFOLIO } from '../data/portfolio';

export const SITE_URL = 'https://www.venkatasai.tech';
const SITE_NAME = 'Venkata Sai';
const DEFAULT_TITLE =
  'Venkata Sai — Full-Stack Developer · AI, Security & IoT';
const DEFAULT_DESCRIPTION =
  'Ponaka Venkata Sai — Full-Stack Developer building AI integrations, security applications, and embedded IoT systems.';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const DEFAULT_OG_IMAGE_ALT =
  'Ponaka Venkata Sai — Full-Stack Developer specializing in AI, Security, and Embedded IoT';
const INDEXABLE_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow';

interface RouteSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageType: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageAlt: string;
}

function clampMetaDescription(text: string, maxLength = 160): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const boundary = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;
  return `${boundary.replace(/[,;:·–—-]+$/, '').trim()}…`;
}

function inferImageMimeType(src: string): string {
  const lower = src.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

export function resolveRouteSeo(rawPathname: string): RouteSeo {
  const pathname = rawPathname.replace(/\/+$/, '') || '/';

  if (pathname === '/contact') {
    return {
      title: `Contact — ${SITE_NAME} · Full-Stack Developer`,
      description: clampMetaDescription(
        `Get in touch with Ponaka Venkata Sai. ${PORTFOLIO.contact.availability}`
      ),
      canonicalUrl: `${SITE_URL}/contact`,
      robots: INDEXABLE_ROBOTS,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageType: 'image/jpeg',
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    };
  }

  if (pathname.startsWith('/projects/')) {
    const projectId = pathname.slice('/projects/'.length);
    const project = PORTFOLIO.featuredProjects.find((item) => item.id === projectId);

    if (!project) {
      return {
        title: `Project not found — ${SITE_NAME}`,
        description: DEFAULT_DESCRIPTION,
        canonicalUrl: `${SITE_URL}${pathname}`,
        robots: NOINDEX_ROBOTS,
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE,
        ogImageType: 'image/jpeg',
        ogImageWidth: 1200,
        ogImageHeight: 630,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      };
    }

    const preview = project.screenshots[0];
    const hasPreview = Boolean(preview?.src);

    return {
      title: `${project.title} — ${SITE_NAME}`,
      description: clampMetaDescription(project.summary),
      canonicalUrl: `${SITE_URL}/projects/${project.id}`,
      robots: INDEXABLE_ROBOTS,
      ogType: 'article',
      ogImage: hasPreview ? `${SITE_URL}${preview.src}` : DEFAULT_OG_IMAGE,
      ogImageType: hasPreview ? inferImageMimeType(preview.src) : 'image/jpeg',
      ogImageWidth: hasPreview ? preview.width : 1200,
      ogImageHeight: hasPreview ? preview.height : 630,
      ogImageAlt: hasPreview ? preview.alt : `${project.title} — ${project.subtitle}`,
    };
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalUrl: `${SITE_URL}/`,
    robots: INDEXABLE_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeo(seo: RouteSeo): void {
  document.title = seo.title;
  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'robots', seo.robots);
  upsertLink('canonical', seo.canonicalUrl);

  upsertMeta('property', 'og:type', seo.ogType);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:url', seo.canonicalUrl);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('property', 'og:image:secure_url', seo.ogImage);
  upsertMeta('property', 'og:image:type', seo.ogImageType);
  upsertMeta('property', 'og:image:width', String(seo.ogImageWidth));
  upsertMeta('property', 'og:image:height', String(seo.ogImageHeight));
  upsertMeta('property', 'og:image:alt', seo.ogImageAlt);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);
  upsertMeta('name', 'twitter:image:alt', seo.ogImageAlt);
}
