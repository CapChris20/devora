// Web app manifest — lets students "Add to Home Screen" / "Install" Devora like an app.
// Next.js serves this at /manifest.webmanifest and links it from every page automatically.
// Manipulate here: name, colors and the page it opens on.

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Devora — CECS Campus Hub",
    short_name: "Devora",
    description: "The official campus hub for CECS students at UM-Dearborn.",
    // Opens on the Discovery Grid; signed-out students get sent to login from there
    start_url: "/find-students",
    scope: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
