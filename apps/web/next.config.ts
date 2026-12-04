import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isGithubPages
    ? {
        output: "export",
        basePath: "/moon-paati",
        assetPrefix: "/moon-paati/",
      }
    : {}),
  transpilePackages: ["@moon-paati/shared-types", "@moon-paati/game-core"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
