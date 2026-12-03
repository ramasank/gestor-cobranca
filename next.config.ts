import type { NextConfig } from "next";

// Sistema interno: todas as páginas leem dados frescos do banco a cada acesso,
// por isso o Cache Components fica desligado.
const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // O selo do modo dev ficava em cima do botão "Sair" do menu lateral.
  devIndicators: { position: "bottom-right" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
