/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  experimental: { externalDir: true },
  trailingSlash: true,
  webpack: (config) => {
    // the shared core is written with ESM ".js" import paths that point at ".ts" files
    config.resolve.extensionAlias = { ".js": [".ts", ".tsx", ".js"] };
    return config;
  },
};
export default nextConfig;
