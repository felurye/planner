import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  // No GitHub Pages o endereço vem do workflow; as redes sociais só aceitam imagem com endereço completo.
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Planner",
  description: "Monte o vision board do ano com as suas fotos, transforme cenas em metas e marque os passos da semana. Tudo fica em uma pasta sua.",
  // Vale para todas as páginas; o título da prévia é o de cada uma. O WhatsApp pode ignorar imagens acima de uns 600 KB.
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Planner",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "As capas do planner anual e dos cadernos literários, com o texto: Monte o seu ano, azulejo por azulejo" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
