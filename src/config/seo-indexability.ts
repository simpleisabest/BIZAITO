import { helpArticles } from "@/lib/help/catalog";

export const SITE_URL_FALLBACK = "https://www.bizaito.com";

export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL_FALLBACK).replace(/\/$/, "");
}

export type IndexableRoute = Readonly<{
  path: string;
  contentType: "page" | "help";
  lastModified?: string;
}>;

const staticIndexableRoutes: readonly IndexableRoute[] = [
  { path: "/", contentType: "page" },
  { path: "/ko/help", contentType: "help" },
];

export function getIndexableRoutes(): readonly IndexableRoute[] {
  const publishedHelp = helpArticles
    .filter((article) => article.status === "published" && article.locale === "ko")
    .map((article) => ({
      path: `/ko/help/${article.slug}`,
      contentType: "help" as const,
      lastModified: article.updatedAt,
    }));

  return [...staticIndexableRoutes, ...publishedHelp];
}

export const robotsDisallowedPrefixes = [
  "/admin",
  "/admin-preview",
  "/admin-login-preview",
  "/center-preview",
  "/challenge-preview",
  "/member-preview",
  "/my",
  "/auth",
  "/login",
  "/signup",
  "/join",
  "/search",
  "/api",
] as const;
