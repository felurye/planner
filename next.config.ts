import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // No GitHub Pages o site fica em /planner; o workflow informa o caminho.
  basePath: process.env.BASE_PATH,
  // Para os poucos endereços que o app monta sem o <Link>.
  env: { BASE_PATH: process.env.BASE_PATH ?? "" },
};

export default nextConfig;
