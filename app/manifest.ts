import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Supun Silva · Full-Stack Developer",
    short_name: "Supun Silva",
    description:
      "Full-stack developer building scalable web applications and AI-driven solutions.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a090b",
    theme_color: "#0a090b",
  };
}
