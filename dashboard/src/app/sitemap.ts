import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://clinical-trials-patient-outcomes-in.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "landscape", "design", "endpoints", "proms", "trajectories", "missing", "models", "responder", "reporting", "methods"];
  return routes.map((route) => ({
    url: `${base}/${route}`,
    lastModified: new Date("2026-12-05"),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
