import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a post can carry a picture from the computer (made smaller first, see media-editor.tsx); the default is 1 MB
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default nextConfig;
