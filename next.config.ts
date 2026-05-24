import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  // Empty turbopack config tells Next.js we've explicitly chosen webpack for
  // production builds (required because @serwist/next injects a webpack
  // configuration). Silences the Next.js 15.6+ "webpack config may have been
  // added by a plugin" warning that surfaces during Vercel builds.
  turbopack: {},
};

export default withSerwist(nextConfig);
