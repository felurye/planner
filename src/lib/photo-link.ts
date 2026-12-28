const NOT_FOUND = "Não consegui pegar essa imagem. O link precisa ser da imagem, não da página: no site, clique nela com o botão direito e escolha “Copiar endereço da imagem”.";

async function get(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}

async function getImage(url: string) {
  const blob = await (await get(url)).blob();
  if (!blob.type.startsWith("image/")) throw new Error(`${url}: ${blob.type}`);
  return blob;
}

/** O link de um pin é uma página; o Pinterest diz qual é a imagem dela. */
async function pinImage(id: string): Promise<string> {
  const { data } = await (await get(`https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${id}`)).json();
  // O serviço informa até 564 px de largura; a mesma imagem existe em 736.
  return data[0].images["564x"].url.replace("/564x/", "/736x/");
}

/** Baixa a imagem de um link. Envia o link para fora: só chame quando a pessoa pedir. As mensagens de erro são para a tela. */
export async function fetchPhoto(link: string): Promise<Blob> {
  const url = URL.parse(link.trim());
  if (!url || !/^https?:$/.test(url.protocol)) throw new Error("Cole o link inteiro, começando com https://.");
  if (url.hostname === "pin.it") throw new Error("Esse é o link curto do Pinterest. Abra-o no navegador e copie o endereço que aparece, com “/pin/” no meio.");

  let image = url.href;
  if (/(^|\.)pinterest\.[a-z.]+$/.test(url.hostname)) {
    const pin = url.pathname.match(/^\/pin\/(?:.*--)?(\d+)(?:\/|$)/)?.[1];
    if (!pin) throw new Error("Esse link do Pinterest não é de um pin. Abra a imagem que você quer e copie o endereço dela.");
    image = await pinImage(pin).catch(() => { throw new Error("O Pinterest não entregou esse pin. Ele pode ser privado ou ter sido apagado."); });
  }
  // Muitos sites, como o Pinterest, não deixam outra página ler a imagem. O wsrv.nl busca e repassa.
  return getImage(image)
    .catch(() => getImage(`https://wsrv.nl/?${new URLSearchParams({ url: image })}`))
    .catch(() => { throw new Error(NOT_FOUND); });
}
