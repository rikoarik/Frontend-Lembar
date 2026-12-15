import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { fetchMarketingPage, type MarketingSlug } from './fetchMarketingPage';
import { publicBrandCopy } from './brandCopy';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://app.lembar.web.id').replace(
  /\/$/,
  '',
);

type MarketingMetadataFallback = {
  title: string;
  description: string;
  canonical: string;
};

/**
 * Builds metadata from the published, schema-validated CMS document while
 * preserving a static page-specific fallback when the public API is down.
 */
export async function marketingMetadata(
  slug: MarketingSlug,
  fallback: MarketingMetadataFallback,
): Promise<Metadata> {
  const page = await fetchMarketingPage(slug);
  const title = publicBrandCopy(page?.seo.title || fallback.title);
  const description = publicBrandCopy(page?.seo.description || fallback.description);
  const noIndex = page?.seo.noIndex ?? false;
  return {
    ...(await publicMetadata({ ...fallback, title, description })),
    robots: { index: !noIndex, follow: !noIndex },
  };
}

export async function publicMetadata({
  title,
  description,
  canonical,
  socialTitle = title,
  ogDescription = description,
  twitterDescription = ogDescription,
}: MarketingMetadataFallback & {
  socialTitle?: string;
  ogDescription?: string;
  twitterDescription?: string;
}): Promise<Metadata> {
  const english = (await getLocale()) === 'en';
  const image = english ? '/forma/cover-en.png' : '/forma/cover-id.png';
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description: ogDescription,
      url: canonical,
      siteName: 'Forma Class',
      locale: english ? 'en_US' : 'id_ID',
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: 'Forma Class' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: twitterDescription,
      images: [image],
    },
  };
}
