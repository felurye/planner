import { PlannerStore } from "@/components/store";

export const metadata = { title: { template: "%s · Planner literário", default: "Planner literário" } };

export default function ReadingLayout({ children }: LayoutProps<"/literario">) {
  return <PlannerStore planner="literario">{children}</PlannerStore>;
}
