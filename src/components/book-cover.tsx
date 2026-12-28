import { AREAS } from "@/planners/anual/areas";
import type { Reading } from "@/planners/literario";
import { Photo } from "./photo";

const COLORS = Object.values(AREAS).map((a) => a.color);

/** A foto da capa ou, sem foto, uma capa com o título, sempre da mesma cor para o mesmo livro. */
export function BookCover({ book, alt = "" }: { book: Reading; alt?: string }) {
  if (book.cover) return <span className="book-cover"><Photo key={book.cover} id={book.cover} alt={alt} /></span>;
  const color = COLORS[[...book.id].reduce((t, c) => t + c.charCodeAt(0), 0) % COLORS.length];
  return <span className="book-cover" style={{ background: color }} aria-hidden="true"><strong>{book.title || "Livro sem título"}</strong><small>{book.author}</small></span>;
}
