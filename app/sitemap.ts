import { MetadataRoute } from "next"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://democracyproject.io"

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/proposals",
    "/categories",
    "/constitution",
    "/dashboard",
    "/ai-lab",
    "/pricing",
    "/about",
    "/how-it-works",
    "/faq",
    "/legal",
    "/sign-in",
    "/sign-up",
    "/proposals/new",
    "/solutions",
  ]

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly" as const,
    priority: route === "" ? 1 : route === "/proposals" ? 0.9 : 0.7,
  }))
}
