import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/moon-paati" : "";

const nextConfig: NextConfig = {
  ...(isGithubPages
    ? {
      output: "export",
      basePath,
      assetPrefix: `${basePath}/`,
    }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  transpilePackages: ["@moon-paati/shared-types", "@moon-paati/game-core"],
  images: {
    unoptimized: true,
  },
  ...(!isGithubPages
    ? {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
