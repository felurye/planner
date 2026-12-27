import { Tabs } from "@/components/yearly";
import { yearlyName } from "@/planners/anual/plan";

// shortcut: o site é estático e cada ano vira um conjunto de arquivos; aumentar a lista antes de 2050.
export function generateStaticParams() {
  return Array.from({ length: 26 }, (_, i) => ({ year: String(2025 + i) }));
}

export async function generateMetadata({ params }: LayoutProps<"/anual/[year]">) {
  const name = yearlyName((await params).year);
  return { title: { template: `%s · ${name}`, default: name } };
}

export default function YearLayout({ children }: LayoutProps<"/anual/[year]">) {
  return (
    <main className="yearly">
      <Tabs />
      {children}
    </main>
  );
}
