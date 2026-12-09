import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The two interactive reference designs were replaced by real PrepProof case studies.
  // Links that were already shared land on the case-study list instead of a 404.
  async redirects() {
    return ["company-knowledge", "quote-desk"].map((slug) => ({
      source: `/work/${slug}`,
      destination: "/#systems",
      permanent: false,
    }));
  },
};

export default nextConfig;
