import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.FEELCURVE_NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  turbopack: {
    resolveAlias: {
      // 上传工作台只在浏览器编译 ZIP，避免 Client Component SSR 解析 Node 入口。
      "esbuild-wasm": "esbuild-wasm/lib/browser.js",
    },
  },
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  devIndicators: false,
  experimental: {
    globalNotFound: true,
  },
  async redirects() {
    // Keep shared links to folded demos usable. Next forwards existing query values.
    return [
      { source: "/effects/card-fan", destination: "/effects/color-fan?cards=1", permanent: true },
      { source: "/effects/text-wave", destination: "/effects/staggered-text?wave=1", permanent: true },
      { source: "/effects/image-trail", destination: "/effects/cursor-trail?images=1", permanent: true },
    ];
  },
  async headers() {
    const adminHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ];
    const privateAssetHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Pragma", value: "no-cache" },
      { key: "Vary", value: "Cookie" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ];
    const immutableRuntimeHeaders = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Access-Control-Allow-Origin", value: "*" },
      { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
    ];
    return [
      { source: "/admin", headers: adminHeaders },
      { source: "/admin/:path*", headers: adminHeaders },
      { source: "/me", headers: privateAssetHeaders },
      { source: "/me/:path*", headers: privateAssetHeaders },
      { source: "/s", headers: [...privateAssetHeaders, { key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/u/:path*", headers: privateAssetHeaders },
      { source: "/p/:path*", headers: privateAssetHeaders },
      { source: "/c/:path*", headers: privateAssetHeaders },
      { source: "/community", headers: privateAssetHeaders },
      { source: "/demo-runtime/:path*", headers: immutableRuntimeHeaders },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // P0 不上传 source map；等配置 SENTRY_AUTH_TOKEN 后再做 P1。
  // 没有 token 时构建也不会失败。
  sourcemaps: { disable: true },
  silent: true,
  telemetry: false,
});
