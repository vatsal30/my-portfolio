import type { Metadata } from "next";

export const SITE_URL = "https://vectorbuilds.dev";
export const SITE_NAME = "Vatsal Vora Portfolio";

/**
 * Per-page metadata with a canonical URL and Open Graph / Twitter tags that point at
 * this page, not the home page. The root layout's title template adds "| Vatsal Vora".
 */
export function pageMetadata({
  path,
  title,
  description,
  image = "/opengraph-image",
  twitterImage = "/twitter-image",
}: {
  path: string;
  title: string;
  description: string;
  /** Setting openGraph on a page drops the inherited file-based image, so name it again. */
  image?: string;
  twitterImage?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_US", siteName: SITE_NAME, url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, creator: "@vatsal30", images: [twitterImage] },
  };
}
