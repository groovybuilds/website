import type { MetadataRoute } from "next";
import { projectHref, SERVICE_PORTFOLIOS } from "@/lib/service-portfolio";

const siteUrl = "https://groovybuilds.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...SERVICE_PORTFOLIOS.map(({ slug }) => ({
      url: `${siteUrl}/services/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    ...SERVICE_PORTFOLIOS.flatMap((service) => (service.projects ?? []).map((project) => ({
      url: `${siteUrl}${projectHref(service.slug, project.slug)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))),
    {
      url: `${siteUrl}/remodel-calculator`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/resources`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/resources/nashville-bathroom-remodel-cost`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/resources/nashville-kitchen-remodel-cost`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/resources/nashville-dadu-conversion-guide`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/faq`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/careers`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/shop`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
