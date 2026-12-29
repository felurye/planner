"use client";

import Link from "next/link";
import { NotebookPen } from "lucide-react";
import { BookCover } from "@/components/book-cover";
import { Check } from "@/components/fields";
import { useSelection } from "@/components/store";
import { READINGS_NAME, indicated, placeAndYear, readKey, readings, type Reading } from "@/planners/literario";
import { useReadings } from "@/planners/literario/use-readings";

export default function Readings() {
  const books = useSelection(readings);
  const { add } = useReadings();

  const create = (form: FormData) => {
    const title = String(form.get("title")).trim();
    if (title) add(title, String(form.get("author")).trim(), form.get("list") === "lido");
  };

  return (
    <section className="page grid-paper">
      <h1>{READINGS_NAME}</h1>
      <p>Tudo o que você marca como lido nos cadernos de indicações aparece aqui. Acrescente os outros livros, e abra cada um para escrever suas notas.</p>
      <form className="new-item" action={create}>
        <label>Livro <input className="line" name="title" required maxLength={300} list="indicated" placeholder="Título do livro" /></label>
        <label>Autoria <input className="line" name="author" maxLength={300} placeholder="Opcional" /></label>
        <label>Lista
          <select className="select" name="list"><option value="quero">Quero ler</option><option value="lido">Já li</option></select>
        </label>
        <button type="submit" className="button solid">Adicionar livro</button>
        <datalist id="indicated">{indicated.map((b) => <option key={b.id} value={b.title}>{b.author}</option>)}</datalist>
      </form>
      <Shelf name="Quero ler" books={books.filter((b) => !b.read)} empty="Nenhum livro na fila. Escreva acima o próximo que você quer ler." />
      <Shelf name="Já li" books={books.filter((b) => b.read)} empty="Nenhum livro lido ainda. Marque aqui ou nos cadernos, e ele aparece nesta lista." />
    </section>
  );
}

function Shelf({ name, books, empty }: { name: string; books: Reading[]; empty: string }) {
  const { moveTo } = useReadings();
  return (
    <section className="shelf">
      <h2>{name} <span className="count">{books.length}</span></h2>
      {books.length === 0 ? <p>{empty}</p> : (
        <ul>
          {books.map((b) => (
            <li key={b.id} data-item={b.id}>
              <Link href={`/literario/leituras/livro?id=${b.id}`}>
                <BookCover book={b} />
                <span>{b.title || "Livro sem título"}</span>
              </Link>
              {b.author && <small>{b.author}</small>}
              {placeAndYear(b) && <small>{placeAndYear(b)}</small>}
              {b.origin && <small className="origin">{b.origin.name}</small>}
              {b.hasNotes && <small className="has-notes"><NotebookPen size={16} aria-hidden="true" /> Com notas</small>}
              <Check k={readKey(b.id)} label={`Já li ${b.title}`} onToggle={(read) => moveTo(b, read)}><span>Já li</span></Check>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
