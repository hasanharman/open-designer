import type { NextConfig } from "next"
import path from "node:path"

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname, "../.."),
  },
  transpilePackages: [
    "@open-designer/catalog",
    "@open-designer/codegen",
    "@open-designer/designer",
    "@open-designer/renderer",
  ],
}

export default nextConfig
