"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookCover } from "@/components/book-cover";
import { CoverSearch } from "@/components/cover-search";
import { Area, Check, Line } from "@/components/fields";
import { useSelection } from "@/components/store";
import { PhotoUpload } from "@/components/yearly";
import { findReading, placeAndYear, readKey, readingKey } from "@/planners/literario";
import { useReadings } from "@/planners/literario/use-readings";

export default function BookPage() {
  const id = useSearchParams().get("id") ?? "";
  const book = useSelection((v) => findReading(v, id));
  const { setRead, remove, replaceCover, removeCover } = useReadings();
  const router = useRouter();
  if (!book) return <section className="page grid-paper"><p>Este livro não está nas suas leituras. <Link href="/literario/leituras">Ver todas</Link></p></section>;

  return (
    <>
      <div className="spread">
        <section className="page book-side">
          <BookCover book={book} alt={`Capa de ${book.title}`} />
          <div className="actions">
            <PhotoUpload label={book.cover ? "Trocar capa" : "Pôr capa"} onPhoto={(cover) => replaceCover(id, cover)} />
            {book.cover && <button type="button" className="button" onClick={() => removeCover(book)}><Trash2 size={18} aria-hidden="true" /> Remover capa</button>}
          </div>
          <CoverSearch key={id} title={book.title} author={book.author} onPhoto={(cover) => replaceCover(id, cover)} />
        </section>
        <section className="page grid-paper">
          <h1>{book.title || "Livro sem título"}</h1>
          {book.origin ? (
            <p>{book.author}. {placeAndYear(book)}. Indicado em <Link href={book.origin.href}>{book.origin.name}</Link>.</p>
          ) : (
            <>
              <label className="field">Título <Line k={readingKey(id, "titulo")} label="Título do livro" maxLength={300} /></label>
              <label className="field">Autoria <Line k={readingKey(id, "autor")} label="Autoria" maxLength={300} /></label>
            </>
          )}
          <div className="field book-notes">Minhas notas <Area k={readingKey(id, "notas")} label={`Notas: ${book.title}`} rows={14} placeholder="O que ficou desta leitura?" /></div>
          <div className="goal-footer">
            <Check k={readKey(id)} label="Já li" onToggle={(read) => setRead(id, read)}><span>Já li</span></Check>
            <button type="button" className="link" onClick={() => { remove(book); router.push("/literario/leituras"); }}>Remover das leituras</button>
          </div>
        </section>
      </div>
      <nav className="pager"><Link href="/literario/leituras">← Minhas leituras</Link></nav>
    </>
  );
}
