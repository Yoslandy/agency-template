/**
 * SEO HEAD COMPONENT
 * ==================
 * Reusable SEO component for all pages.
 * 
 * To customize per client:
 * - Update SITE_CONFIG below with actual business info
 * - Replace the default OG image
 */
import { Helmet } from "react-helmet-async";

const SITE_CONFIG = {
  siteName: "Lumina Digital",
  siteUrl: "",
  defaultTitle: "Lumina Digital - Premium Digital Agency",
  defaultDescription: "Lumina Digital builds exceptional digital experiences. Web development, design, and marketing solutions for ambitious brands.",
  defaultOgImage: "/og-default.png",
};

interface SEOHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: "summary" | "summary_large_image";
  canonicalUrl?: string;
  noIndex?: boolean;
}

export function SEOHead({
  title,
  description = SITE_CONFIG.defaultDescription,
  ogImage = SITE_CONFIG.defaultOgImage,
  ogType = "website",
  twitterCard = "summary_large_image",
  canonicalUrl,
  noIndex = false,
}: SEOHeadProps) {
  const fullTitle = title
    ? `${title} | ${SITE_CONFIG.siteName}`
    : SITE_CONFIG.defaultTitle;

  const fullOgImage = ogImage.startsWith("http")
    ? ogImage
    : `${SITE_CONFIG.siteUrl}${ogImage}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_CONFIG.siteName} />

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullOgImage} />
    </Helmet>
  );
}
