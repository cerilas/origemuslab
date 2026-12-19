import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  skipTrailingSlashRedirect: true,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/pages/about.html", destination: "/about", permanent: true },
      {
        source: "/pages/research-programs.html",
        destination: "/research-programs",
        permanent: true,
      },
      {
        source: "/pages/projects.html",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/pages/model-library.html",
        destination: "/model-library",
        permanent: true,
      },
      {
        source: "/pages/publications.html",
        destination: "/publications",
        permanent: true,
      },
      {
        source: "/pages/people.html",
        destination: "/people",
        permanent: true,
      },
      {
        source: "/pages/training-consulting.html",
        destination: "/training-consulting",
        permanent: true,
      },
      {
        source: "/pages/highlights.html",
        destination: "/highlights",
        permanent: true,
      },
      {
        source: "/pages/contact.html",
        destination: "/contact",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
