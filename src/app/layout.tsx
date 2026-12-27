import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  // No GitHub Pages o endereço vem do workflow; as redes sociais só aceitam imagem com endereço completo.
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Planner",
  description: "Planner pessoal digital",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
