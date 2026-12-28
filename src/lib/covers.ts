export type CoverOption = { source: "Apple Books" | "Open Library"; title: string; author: string; thumb: string; image: string };

const text = (x: unknown) => (typeof x === "string" ? x : "");

async function getJson(url: string, params: Record<string, string>) {
  const r = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

async function apple(title: string, author: string): Promise<CoverOption[]> {
  const { results } = await getJson("https://itunes.apple.com/search", { term: `${title} ${author}`.trim(), country: "BR", media: "ebook", limit: "6" });
  return (results as Record<string, unknown>[]).filter((r) => text(r.artworkUrl100).startsWith("https://")).slice(0, 6).map((r) => {
    // O fim do endereço é o tamanho da imagem: ".../100x100bb.jpg".
    const sized = (size: number) => text(r.artworkUrl100).replace(/\/[^/]+$/, `/${size}x${size}bb.jpg`);
    return { source: "Apple Books", title: text(r.trackName), author: text(r.artistName), thumb: sized(300), image: sized(1000) };
  });
}

async function openLibrary(title: string, author: string): Promise<CoverOption[]> {
  const { docs } = await getJson("https://openlibrary.org/search.json", { title, ...(author && { author }), fields: "title,author_name,cover_i", limit: "12" });
  return (docs as { title?: unknown; author_name?: unknown[]; cover_i?: unknown }[]).filter((d) => typeof d.cover_i === "number").slice(0, 6).map((d) => {
    const sized = (size: "M" | "L") => `https://covers.openlibrary.org/b/id/${d.cover_i}-${size}.jpg`;
    return { source: "Open Library", title: text(d.title), author: text(d.author_name?.[0]), thumb: sized("M"), image: sized("L") };
  });
}

/** Envia título e autoria para fora: só chame quando a pessoa pedir. Se uma fonte falhar, vale a outra. */
export async function searchCovers(title: string, author: string): Promise<CoverOption[]> {
  const found = await Promise.allSettled([apple(title, author), openLibrary(title, author)]);
  if (found.every((f) => f.status === "rejected")) throw new Error("Nenhuma fonte de capas respondeu.");
  return found.flatMap((f) => (f.status === "fulfilled" ? f.value : []));
}
