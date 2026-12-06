import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Planner",
  description: "Planner pessoal digital",
};

// Fontes pelo nome real da família, como nas páginas do canvas de design.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400;1,8..60,600&family=Quicksand:wght@500;600;700&family=Josefin+Slab:wght@600;700&family=Noto+Sans+KR:wght@700&family=Noto+Sans+SC:wght@700&family=Noto+Sans+Mongolian&display=swap";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>{children}</body>
    </html>
  );
}
