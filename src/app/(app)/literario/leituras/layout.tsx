import { areaColors } from "@/planners/anual/areas";
import { READINGS_NAME } from "@/planners/literario";

export const metadata = { title: READINGS_NAME };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <main className="yearly" style={areaColors("estudos")}>{children}</main>;
}
