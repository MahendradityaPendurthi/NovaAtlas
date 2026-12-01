import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  // Keep links to the old static pages working after the revamp.
  async redirects() {
    return [
      { source: "/fp.html", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/bjd.html", destination: "/dictionary", permanent: true },
      { source: "/articles.html", destination: "/giants", permanent: true },
      { source: "/podcasts", destination: "/giants", permanent: true },
      { source: "/net.html", destination: "/events", permanent: true },
      { source: "/stts.html", destination: "/tools", permanent: true },
      { source: "/fpt.html", destination: "/tools#money", permanent: true },
    ];
  },
};

export default nextConfig;
