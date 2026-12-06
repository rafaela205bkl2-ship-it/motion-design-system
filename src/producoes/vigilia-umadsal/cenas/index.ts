import type React from "react";
import type { CenaProps } from "../../_runtime/ProducaoGenerica";
import { C1Abertura, C2MeiaNoite, C3Instagram, C4Notificacoes, C5Esgotadas } from "./abertura";
import { C14Pastor, C15Complicado, C16Incrivel, C17Engajando, C18Final } from "./final";
import { C6WhatsApp, C7ComoAssim, C8QuatroHoras, C9NaoEntendi } from "./meio";
import { C10MilVagas, C11Galera, C12MeuDeus, C13MaisGente } from "./numeros";

/** id da cena (timeline.json) → componente. */
export const CENAS: Record<string, React.FC<CenaProps>> = {
  "cena-1": C1Abertura,
  "cena-2": C2MeiaNoite,
  "cena-3": C3Instagram,
  "cena-4": C4Notificacoes,
  "cena-5": C5Esgotadas,
  "cena-6": C6WhatsApp,
  "cena-7": C7ComoAssim,
  "cena-8": C8QuatroHoras,
  "cena-9": C9NaoEntendi,
  "cena-10": C10MilVagas,
  "cena-11": C11Galera,
  "cena-12": C12MeuDeus,
  "cena-13": C13MaisGente,
  "cena-14": C14Pastor,
  "cena-15": C15Complicado,
  "cena-16": C16Incrivel,
  "cena-17": C17Engajando,
  "cena-18": C18Final,
};
