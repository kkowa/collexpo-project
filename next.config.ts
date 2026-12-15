import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Dockerfile sets this to get a small, self-contained server.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  async redirects() {
    return [
      {
        // Admins used to have their own sign-in page.
        source: "/admin/sign-in/:path*",
        destination: "/sign-in?redirect_url=/admin",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
