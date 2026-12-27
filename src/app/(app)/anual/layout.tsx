import { PlannerStore } from "@/components/store";

export const metadata = { title: "Planner anual" };

export default function YearlyLayout({ children }: LayoutProps<"/anual">) {
  return <PlannerStore planner="anual">{children}</PlannerStore>;
}
