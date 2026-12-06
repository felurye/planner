import { Line } from "@/components/fields";

const COLUNAS = [
  ["titulo", "Título"],
  ["autor", "Autor(a)"],
  ["territorio", "Território"],
  ["eixo", "Eixo"],
  ["nota", "Nota"],
] as const;

export default function Registro() {
  return (
    <main className="leste">
      <section className="page grade registro">
        <h1>Registro de leituras</h1>
        <div className="tabela">
          <table>
            <thead>
              <tr>
                <th scope="col">#</th>
                {COLUNAS.map(([, nome]) => <th key={nome} scope="col">{nome}</th>)}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 36 }, (_, i) => (
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  {COLUNAS.map(([id, nome]) => (
                    <td key={id}><Line k={`leste.registro.${i + 1}.${id}`} label={`${nome}, linha ${i + 1}`} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
