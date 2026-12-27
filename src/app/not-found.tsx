import Link from "next/link";
import { Gate } from "@/components/gate";
import "./(app)/anual/anual.css";

export const metadata = { title: "Página não encontrada · Planner" };

export default function NotFoundPage() {
  return (
    <Gate title="Esta página não existe">
      <p>O endereço pode ter mudado ou vindo incompleto. Seus dados não têm relação com isso: eles continuam na sua pasta.</p>
      <Link className="button solid" href="/painel">Abrir meus planners</Link>
    </Gate>
  );
}
