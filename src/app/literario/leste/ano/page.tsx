import Link from "next/link";
import { ANO, MESES, semanasDoMes } from "@/planners/literario";

const SIGLAS = ["S", "T", "Q", "Q", "S", "S", "D"];

export default function Ano() {
  return (
    <main className="leste">
      <section className="page grade ano">
        <h1>{ANO} em um olhar</h1>
        <div className="ano-grid">
          {MESES.map((m, i) => (
            <div key={m}>
              <h3><Link href={`/literario/leste/mes/${i + 1}`}>{m}</Link></h3>
              <div className="mini">
                {SIGLAS.map((s, j) => <span key={j} className="dow">{s}</span>)}
                {semanasDoMes(ANO, i + 1).flat().map((d, j) => (
                  <span key={j} className={j % 7 >= 5 ? "fds" : undefined}>{d ?? ""}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
