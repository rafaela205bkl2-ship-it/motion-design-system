#!/usr/bin/env node
/**
 * Baixa as fontes do Google usadas pela biblioteca para public/fonts/ e gera
 * src/lib/fontes-locais.json. Assim o render não depende de rede (o navegador
 * do render nem sempre alcança fonts.gstatic.com) e fica idêntico em qualquer máquina.
 *
 *   node scripts/baixar-fontes.mjs
 *
 * Para acrescentar uma fonte: inclua { modulo, pesos } em FONTES e rode de novo.
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SUBSETS = ["latin", "latin-ext"];
const FONTES = [
  { modulo: "Inter", pesos: ["400", "500", "600", "700", "800", "900"] },
  { modulo: "PlusJakartaSans", pesos: ["500", "700", "800"] },
  { modulo: "Manrope", pesos: ["500", "700", "800"] },
  { modulo: "BricolageGrotesque", pesos: ["500", "700", "800"] },
];

const manifesto = {};
for (const { modulo, pesos } of FONTES) {
  const info = (await import(`@remotion/google-fonts/${modulo}`)).getInfo();
  const pasta = join(ROOT, "public", "fonts", modulo);
  mkdirSync(pasta, { recursive: true });
  manifesto[info.fontFamily] = [];
  for (const peso of pesos) {
    for (const subset of SUBSETS) {
      const url = info.fonts.normal?.[peso]?.[subset];
      if (!url) continue;
      const arquivo = basename(new URL(url).pathname);
      const destino = join(pasta, arquivo);
      if (!existsSync(destino)) {
        // curl respeita o proxy/CA do ambiente
        execFileSync("curl", ["-sSfL", "-o", destino, url]);
      }
      manifesto[info.fontFamily].push({
        weight: peso,
        file: `fonts/${modulo}/${arquivo}`,
        unicodeRange: info.unicodeRanges[subset],
      });
    }
  }
  console.log(`${info.fontFamily}: ${manifesto[info.fontFamily].length} arquivos`);
}
writeFileSync(join(ROOT, "src", "lib", "fontes-locais.json"), JSON.stringify(manifesto, null, 2) + "\n");
console.log("src/lib/fontes-locais.json atualizado");
