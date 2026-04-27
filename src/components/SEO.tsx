import React from "react";
import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
}

export const SEO: React.FC<SEOProps> = ({
  title = "Pixelflow | AI Automations & Premium Web Design in Serbia",
  description = "Pixelflow is a leading agency based in Serbia, specializing in AI-driven business automations and high-fidelity, futuristic web design. We help businesses scale with intelligent workflows and immersive digital experiences.",
  keywords = "AI Automation Serbia, Web Design Belgrade, n8n Automation, Custom React Development, Business Process Automation, Tech Agency Pixelflow",
  image = "/og-image.png",
  url = "https://pixelflow.cloud",
}) => {
  return (
    <Helmet>
      {/* Standard Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Pixelflow Agency" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />

      {/* Canonical Link */}
      <link rel="canonical" href={url} />

      {/* Robots & Googlebot */}
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      
      {/* Schema.org JSON-LD for Organization */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Pixelflow",
          "url": "https://pixelflow.cloud",
          "logo": "https://pixelflow.cloud/logo.svg",
          "description": description,
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Belgrade",
            "addressCountry": "RS"
          },
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "Sales",
            "areaServed": "Global",
            "availableLanguage": ["English", "Serbian"]
          },
          "sameAs": [
            "https://twitter.com/pixelflow",
            "https://linkedin.com/company/pixelflow"
          ]
        })}
      </script>

      {/* Schema.org JSON-LD for Services */}
       <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          "serviceType": "AI Automation and Web Design",
          "provider": {
            "@type": "LocalBusiness",
            "name": "Pixelflow",
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Belgrade",
              "addressCountry": "RS"
            }
          },
          "areaServed": "Global",
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Pixelflow Services",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "AI Business Automations"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "High-Fidelity Web Design"
                }
              }
            ]
          }
        })}
      </script>
    </Helmet>
  );
};
