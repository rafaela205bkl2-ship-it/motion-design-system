/**
 * Carrega fontes empacotadas em public/fonts (baixadas por scripts/baixar-fontes.mjs).
 * Mesma API de resultado de @remotion/google-fonts ({ fontFamily }), mas sem rede
 * no momento do render — o navegador do render nem sempre alcança o Google Fonts.
 */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import manifesto from "./fontes-locais.json";

type Arquivo = { weight: string; file: string; unicodeRange: string };
const fontes = manifesto as Record<string, Arquivo[]>;

const carregadas = new Set<string>();

/** Carrega a família (só os pesos pedidos) e devolve o nome para `fontFamily`. */
export const loadLocalFont = (
  family: string,
  weights?: string[],
): { fontFamily: string } => {
  const lista = fontes[family];
  if (!lista) throw new Error(`Fonte local inexistente: ${family}. Rode node scripts/baixar-fontes.mjs`);
  for (const a of lista) {
    if (weights && !weights.includes(a.weight)) continue;
    const chave = `${family}|${a.weight}|${a.file}`;
    if (carregadas.has(chave)) continue;
    carregadas.add(chave);
    loadFont({
      family,
      url: staticFile(a.file),
      weight: a.weight,
      unicodeRange: a.unicodeRange,
    }).catch(() => undefined);
  }
  return { fontFamily: family };
};
