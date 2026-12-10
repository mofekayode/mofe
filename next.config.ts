import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Retired case-study pages land on the home page instead of a 404.
  async redirects() {
    return [
      "company-knowledge",
      "quote-desk",
      "onboarding-orchestrator",
      "multimodal-intelligence",
      "agent-retrieval",
      "always-on",
      "fleet-health",
    ].map((slug) => ({ source: `/work/${slug}`, destination: "/", permanent: false }));
  },
};

export default nextConfig;
