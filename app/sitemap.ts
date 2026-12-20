import { MetadataRoute } from "next";
import { calculatorHref, calculators, FINANCE_BASE_PATH } from "@/lib/finance/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://vectorbuilds.dev";

  // Using relative URLs here, which get prefixed with metadataBase or we can output full URLs
  const routes = [
    "",
    "/about",
    "/projects",
    "/notes",
    "/interests",
    "/interests/ratings",
    "/toolkit",
    FINANCE_BASE_PATH,
    ...calculators.map((c) => calculatorHref(c.slug)),
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split("T")[0],
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  return [...routes];
}
