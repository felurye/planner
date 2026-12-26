import { notFound } from "next/navigation";
import { Abas } from "@/components/anual";

export const instant = false;

export default async function AnoLayout({ children, params }: LayoutProps<"/anual/[ano]">) {
  if (!/^20\d\d$/.test((await params).ano)) notFound();
  return (
    <main className="anual">
      <Abas />
      {children}
    </main>
  );
}
