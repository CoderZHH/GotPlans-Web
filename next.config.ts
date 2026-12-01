import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const useCustomDomain = process.env.NEXT_PUBLIC_CUSTOM_DOMAIN === "true";
const basePath = isProd && !useCustomDomain ? "/GotPlans-Web" : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
