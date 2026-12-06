/**
 * Catálogo da biblioteca: tudo o que já existe e como usar.
 *
 * Fonte única para "o que eu posso reutilizar?" — consultado por pessoas,
 * pelo comando `npm run catalogo` e por sessões de IA (ver CLAUDE.md).
 * `npm run validar` falha se algo exportado em index.ts não estiver aqui.
 */

export type CatalogEntry = {
  /** Nome exato do export em src/motion/index.ts. */
  name: string;
  kind:
    | "componente"
    | "transição"
    | "camada"
    | "hook"
    | "tema"
    | "preset"
    | "token"
    | "utilitário";
  file: string;
  description: string;
  /** Props/argumentos mais usados. */
  props?: string[];
  example?: string;
};

export const catalog: CatalogEntry[] = [
  // ------------------------------------------------------------ tokens
  {
    name: "tokens",
    kind: "token",
    file: "src/motion/tokens.ts",
    description:
      "Todos os tokens agrupados (duration, stagger, blur, distance, overshoot).",
  },
  {
    name: "duration",
    kind: "token",
    file: "src/motion/tokens.ts",
    description:
      "Durações em segundos: micro 3q, fast 5q, swap 6q, base 7q, dissolve 9q, reveal 10q, enter 16q, hold 1s, scene 2.5s, outro 4s.",
  },
  {
    name: "stagger",
    kind: "token",
    file: "src/motion/tokens.ts",
    description:
      "Intervalos entre unidades: char 0.03s, word 0.075s, item 0.12s.",
  },
  {
    name: "blur",
    kind: "token",
    file: "src/motion/tokens.ts",
    description:
      "Desfoques em px de design: reveal 18, exit 16, dissolve 28, object 14, depth 22.",
  },
  {
    name: "distance",
    kind: "token",
    file: "src/motion/tokens.ts",
    description: "Distâncias em px de design: text 38, object 420, drift 22.",
  },
  {
    name: "overshoot",
    kind: "token",
    file: "src/motion/tokens.ts",
    description:
      "Sobras: none 0, subtle 2%, base 4%, lively 6.5% (referências ≤ 7%).",
  },
  // ------------------------------------------------------------ curvas
  {
    name: "easings",
    kind: "token",
    file: "src/motion/easing.ts",
    description:
      "Curvas nomeadas: linear, enter, enterSoft, enterStrong, exit, wipe, wipeSmooth, land, camera.",
  },
  {
    name: "resolveEasing",
    kind: "utilitário",
    file: "src/motion/easing.ts",
    description: "Converte nome de curva (ou função) em função de easing.",
  },
  {
    name: "overshootProgress",
    kind: "utilitário",
    file: "src/motion/easing.ts",
    description:
      "Progresso de mola com sobra exata pedida, em uma duração dada.",
    props: ["frame", "fps", "durationInFrames", "amount"],
  },
  {
    name: "dampingForOvershoot",
    kind: "utilitário",
    file: "src/motion/easing.ts",
    description:
      "Amortecimento que produz a sobra pedida (busca binária, memorizada).",
  },
  // ------------------------------------------------------------ temas
  {
    name: "themes",
    kind: "tema",
    file: "src/motion/themes.ts",
    description: "Mapa { base, calmo, vibrante }.",
  },
  {
    name: "baseTheme",
    kind: "tema",
    file: "src/motion/themes.ts",
    description:
      "Traços recorrentes: off-white, cobalto + coral, Plus Jakarta Sans, velocidade 1.",
  },
  {
    name: "calmTheme",
    kind: "tema",
    file: "src/motion/themes.ts",
    description:
      "Particularidades de A: monocromático azul-petróleo, Manrope, mais lento (0.82), pausas 1.3x.",
  },
  {
    name: "vibrantTheme",
    kind: "tema",
    file: "src/motion/themes.ts",
    description:
      "Particularidades de B: multicolor saturado, Bricolage Grotesque, mais rápido (1.15), sobra 6.5%.",
  },
  {
    name: "createTheme",
    kind: "tema",
    file: "src/motion/themes.ts",
    description: "Cria um tema derivado trocando só paleta/fontes/movimento.",
    example: 'createTheme("calmo", { palette: { accent: "#0A7" } })',
  },
  {
    name: "blendThemes",
    kind: "tema",
    file: "src/motion/themes.ts",
    description:
      "Combina dois temas: interpola o movimento e/ou mistura a paleta.",
    example: 'blendThemes("calmo", "vibrante", { motion: 0.5, palette: 0 })',
  },
  {
    name: "mixHex",
    kind: "utilitário",
    file: "src/motion/themes.ts",
    description: "Mistura duas cores hex.",
  },
  {
    name: "MotionProvider",
    kind: "componente",
    file: "src/motion/MotionProvider.tsx",
    description:
      "Define tema e ajustes locais de velocidade/intensidade. Pode ser aninhado.",
    props: ["theme", "speed", "intensity"],
    example: '<MotionProvider theme="vibrante" speed={1.1}>…</MotionProvider>',
  },
  {
    name: "useMotion",
    kind: "hook",
    file: "src/motion/MotionProvider.tsx",
    description:
      "Tokens resolvidos pelo tema: dur(), stag(), blur(), dist(), hold(), px(), palette, theme.",
  },
  {
    name: "useProgress",
    kind: "hook",
    file: "src/motion/MotionProvider.tsx",
    description:
      "Progresso 0→1 entre start e start+duration (segundos), com curva.",
    props: ["start", "duration", "easing"],
  },
  {
    name: "progressAt",
    kind: "utilitário",
    file: "src/motion/MotionProvider.tsx",
    description: "Versão pura de useProgress, para loops.",
  },
  // ------------------------------------------------------------ presets
  {
    name: "textPresets",
    kind: "preset",
    file: "src/motion/presets.ts",
    description: "titulo, impacto, frase, suave, rotulo, reverso.",
    example: '<TextReveal {...textPresets.impacto} text="Olá" />',
  },
  {
    name: "objectPresets",
    kind: "preset",
    file: "src/motion/presets.ts",
    description:
      "queda, pop, deslizeEsquerda, deslizeDireita, subida, flutuante.",
    example: "<ObjectEnter {...objectPresets.queda}>…</ObjectEnter>",
  },
  {
    name: "transitionPreset",
    kind: "preset",
    file: "src/motion/presets.ts",
    description:
      "Transição pronta por nome: radial-rapido, radial-suave, dissolve, fade-branco.",
    example:
      'const t = transitionPreset("radial-rapido", { fps, origin: [0.5, 0.6] })',
  },
  {
    name: "TRANSITION_PRESETS",
    kind: "preset",
    file: "src/motion/presets.ts",
    description: "Lista dos nomes de transição disponíveis.",
  },
  // ------------------------------------------------------------ texto
  {
    name: "TextReveal",
    kind: "componente",
    file: "src/motion/text/TextReveal.tsx",
    description:
      "Revelação por letra/palavra com opacidade, desfoque, deslocamento e escala; saída opcional.",
    props: [
      "text",
      "by",
      "direction",
      "delay",
      "duration",
      "stagger",
      "easing",
      "from",
      "exitAt",
      "exitBy",
      "exitTo",
      "size",
      "font",
      "color",
      "highlightColor",
      "align",
      "maxWidth",
      "intensity",
      "speed",
    ],
    example:
      '<TextReveal text="Seu *título*" by="char" delay={0.4} size={140} />',
  },
  {
    name: "getRevealDuration",
    kind: "utilitário",
    file: "src/motion/text/TextReveal.tsx",
    description: "Tempo total da entrada (unidades × escalonamento + duração).",
  },
  {
    name: "TextSwap",
    kind: "componente",
    file: "src/motion/text/TextSwap.tsx",
    description:
      "Troca de textos no mesmo lugar; saída em desfoque antes do próximo nascer.",
    props: [
      "items[{text, at}]",
      "overlap",
      "lastExitAt",
      "…props de TextReveal",
    ],
    example:
      '<TextSwap items={[{text: "Um.", at: 0.3}, {text: "Dois.", at: 1.3}]} />',
  },
  // ------------------------------------------------------------ objetos
  {
    name: "ObjectEnter",
    kind: "componente",
    file: "src/motion/object/ObjectEnter.tsx",
    description:
      "Entrada com peso: fall (pouso com achatamento), pop, glide, rise; esticamento por velocidade; flutuação.",
    props: [
      "motion",
      "from",
      "distance",
      "delay",
      "duration",
      "overshoot",
      "impact",
      "scaleFrom",
      "rotateFrom",
      "rotate",
      "stretch",
      "float",
      "exitAt",
      "exitTo",
      "intensity",
      "speed",
    ],
    example:
      '<ObjectEnter motion="fall" delay={0.4}><MeuObjeto /></ObjectEnter>',
  },
  // ------------------------------------------------------------ transições
  {
    name: "radialReveal",
    kind: "transição",
    file: "src/motion/transitions/radialReveal.tsx",
    description:
      "Nova cena num círculo a partir de um ponto; borda suave, anel opcional, zoom.",
    props: [
      "origin",
      "softness",
      "ringColor",
      "ringWidth",
      "zoom",
      "exitDepth",
    ],
  },
  {
    name: "blurDissolve",
    kind: "transição",
    file: "src/motion/transitions/blurDissolve.tsx",
    description:
      "Dissolve com desfoque; com `through`, passa por uma cor (fade para branco).",
    props: ["blur", "scale", "through", "throughStrength"],
  },
  {
    name: "motionTiming",
    kind: "utilitário",
    file: "src/motion/transitions/timing.ts",
    description: "Timing de TransitionSeries a partir de token + curva.",
    example: 'motionTiming({ fps, duration: "fast", easing: "wipe" })',
  },
  {
    name: "transitionFrames",
    kind: "utilitário",
    file: "src/motion/transitions/timing.ts",
    description: "Quadros de uma transição, para somar na duração total.",
  },
  // ------------------------------------------------------------ camadas
  {
    name: "Layer",
    kind: "camada",
    file: "src/motion/layers/Layer.tsx",
    description:
      "Plano de profundidade: depth 0 (foco) a 1 (fundo) → desfoque, deriva com paralaxe, empilhamento.",
    props: [
      "depth",
      "blur",
      "drift",
      "driftAngle",
      "driftPeriod",
      "overscan",
      "opacity",
    ],
  },
  {
    name: "Backdrop",
    kind: "camada",
    file: "src/motion/layers/Backdrop.tsx",
    description:
      "Fundo: cor, brilhos radiais em movimento lento, vinheta, granulação procedural.",
    props: ["color", "glows", "glowDrift", "vignette", "grain"],
  },
  {
    name: "KineticType",
    kind: "camada",
    file: "src/motion/layers/KineticType.tsx",
    description:
      "Padrão tipográfico em fileiras alternadas (vazado nas ímpares).",
    props: [
      "text",
      "rows",
      "size",
      "speed",
      "alternate",
      "angle",
      "color",
      "opacity",
    ],
  },
  {
    name: "ColorBloom",
    kind: "camada",
    file: "src/motion/layers/ColorBloom.tsx",
    description: "Ciclo de cores dentro da cena por expansões radiais.",
    props: ["steps[{color, at}]", "origin", "duration", "easing", "softness"],
  },
  {
    name: "ExtrudedText",
    kind: "componente",
    file: "src/motion/text/ExtrudedText.tsx",
    description:
      "Tipografia com volume 3D (lateral por sombras empilhadas + sombra no chão); a espessura pode crescer ao entrar.",
    props: ["text", "size", "color", "sideColor", "depth", "angle", "font", "weight", "stroke", "shadow", "delay", "duration"],
    example:
      "<ExtrudedText text=\"1.000\" size={300} depth={30} delay={0.2} />",
  },
  {
    name: "RollingNumber",
    kind: "componente",
    file: "src/motion/text/RollingNumber.tsx",
    description:
      "Contador que rola até o valor final (odômetro de ref-001), com separador de milhar e visual próprio via render.",
    props: ["to", "from", "delay", "duration", "easing", "separator", "prefix", "suffix", "render"],
    example:
      "<RollingNumber to={1000} duration={1.2} render={(t) => <ExtrudedText text={t} />} />",
  },
  {
    name: "formatNumber",
    kind: "utilitário",
    file: "src/motion/text/RollingNumber.tsx",
    description:
      "Formata número no padrão brasileiro (1.000; 12,5).",
  },
  {
    name: "AccentedText",
    kind: "componente",
    file: "src/motion/text/SyntheticAccents.tsx",
    description:
      "Acentos sintéticos (´ ` ^ ~ ¨ ¸) para fontes de display sem diacríticos. Também via prop `accents` em TextReveal e ExtrudedText.",
    props: ["text", "accents{capTop, weight, color, filter, width}"],
    example:
      "<ExtrudedText text=\"NÃO\" accents={{ capTop: capTopFromMetrics(0.95, { ascent: 0.75, descent: 0.2, capHeight: 0.699 }) }} />",
  },
  {
    name: "capTopFromMetrics",
    kind: "utilitário",
    file: "src/motion/text/SyntheticAccents.tsx",
    description: "Calcula o topo das maiúsculas (em) a partir de ascent/descent/caps da fonte e do line-height.",
  },
  {
    name: "hasAccents",
    kind: "utilitário",
    file: "src/motion/text/SyntheticAccents.tsx",
    description: "Diz se o texto tem letras acentuadas do português.",
  },
  {
    name: "Extrude3D",
    kind: "componente",
    file: "src/motion/object/Extrude3D.tsx",
    description:
      "Dá volume a qualquer forma plana (SVG, ícone, logo, card): fatias em profundidade, perspectiva, rotação X/Y/Z animável, balanço e sombra.",
    props: ["depth", "layers", "shade", "rotateX", "rotateY", "rotateZ", "delay", "duration", "wobble", "perspective", "shadow", "gloss"],
    example:
      "<Extrude3D depth={60} rotateY={[-40, 12]} wobble={6}><MeuIcone /></Extrude3D>",
  },
  {
    name: "ChatBubble",
    kind: "componente",
    file: "src/motion/object/ChatBubble.tsx",
    description:
      "Balão de mensagem/comentário (recebida/enviada) com rabicho, remetente, hora e confirmação de leitura.",
    props: ["text", "side", "sender", "time", "ticks", "color", "textColor", "size", "icon"],
    example:
      "<ObjectEnter motion=\"pop\"><ChatBubble text=\"Já acabou?\" side=\"in\" time=\"00:32\" /></ObjectEnter>",
  },
  {
    name: "TypingDots",
    kind: "componente",
    file: "src/motion/object/ChatBubble.tsx",
    description:
      "Três pontos \"digitando…\" pulsando em sequência.",
    props: ["size", "color", "background", "period"],
  },
  {
    name: "NotificationBadge",
    kind: "componente",
    file: "src/motion/object/ChatBubble.tsx",
    description:
      "Selo vermelho de notificações com pulso nos instantes dados.",
    props: ["count", "size", "color", "pulseAt"],
  },
  {
    name: "PhoneFrame",
    kind: "componente",
    file: "src/motion/object/PhoneFrame.tsx",
    description:
      "Celular genérico (sem marca) com tela para qualquer conteúdo e vibração em intervalos.",
    props: ["width", "frameColor", "screenColor", "vibrate", "vibrateAmount"],
    example:
      "<PhoneFrame width={560} vibrate={[[1, 1.6]]}>…</PhoneFrame>",
  },
  {
    name: "AnalogClock",
    kind: "componente",
    file: "src/motion/object/AnalogClock.tsx",
    description:
      "Relógio de ponteiros que acelera o tempo de `from` a `to` (horas), com arco do intervalo percorrido.",
    props: ["size", "from", "to", "delay", "duration", "easing", "arc", "numerals"],
    example:
      "<AnalogClock from={15} to={19} duration={1.4} arc />",
  },
  {
    name: "UnitGrid",
    kind: "componente",
    file: "src/motion/object/UnitGrid.tsx",
    description:
      "Grade de unidades que vai enchendo (lugares, vagas, pessoas): quantidade literal, em um único SVG.",
    props: ["count","columns","width","gap","fill","order","colorOn","colorOff","shape","pop"],
    example:
      "<UnitGrid count={1000} columns={40} fill={[0.2, 1.4]} order=\"random\" />",
  },
  {
    name: "CameraRig",
    kind: "camada",
    file: "src/motion/layers/CameraRig.tsx",
    description:
      "Câmera virtual: zooms de impacto (punches), tremores, movimentos e deriva, com desfoque de movimento.",
    props: ["punches[{at, scale, duration, release, origin}]", "shakes[{at, amount, duration, rotate}]", "moves", "scale", "drift", "motionBlur"],
    example:
      "<CameraRig punches={[{ at: 1.2, scale: 1.3 }]} shakes={[{ at: 1.2, amount: 24 }]}>…</CameraRig>",
  },
  {
    name: "Halftone",
    kind: "camada",
    file: "src/motion/layers/Halftone.tsx",
    description:
      "Retícula de pontos (meio-tom) em SVG com gradiente radial/linear, deriva e revelação.",
    props: ["color", "spacing", "maxRadius", "gradient", "center", "opacity", "drift", "angle", "reveal"],
  },
  {
    name: "Burst",
    kind: "camada",
    file: "src/motion/layers/Burst.tsx",
    description:
      "Explosão determinística de partículas (confete, pontos, anéis ou JSX) com gravidade e arrasto.",
    props: ["at", "count", "origin", "power", "direction", "spread", "gravity", "life", "colors", "shape", "render"],
    example:
      "<Burst at={1.5} origin={[0.5, 0.4]} count={60} />",
  },
  {
    name: "RayBurst",
    kind: "camada",
    file: "src/motion/layers/RayBurst.tsx",
    description:
      "Raios (sunburst) girando e abrindo a partir de um ponto.",
    props: ["rays", "color", "fill", "origin", "spin", "open", "opacity"],
  },
  {
    name: "GodRays",
    kind: "camada",
    file: "src/motion/layers/GodRays.tsx",
    description:
      "Luz volumétrica cinematográfica: feixes largos e suaves que balançam, fonte estourada, risco anamórfico e poeira na luz.",
    props: ["beams", "color", "origin", "spread", "beamWidth", "intensity", "reveal", "flares", "dust", "streak", "softness", "ambient", "seed"],
  },
  // ------------------------------------------------------------ layout
  {
    name: "useLayout",
    kind: "hook",
    file: "src/lib/layout.ts",
    description:
      "Formato atual, px() (pixels de design), pick({vertical, horizontal, square}), área segura.",
  },
  {
    name: "getFormat",
    kind: "utilitário",
    file: "src/lib/layout.ts",
    description:
      "Formato pela proporção: < 0.9 vertical, > 1.1 horizontal, senão square.",
  },
  {
    name: "FORMATS",
    kind: "token",
    file: "src/lib/layout.ts",
    description:
      "Resoluções padrão: vertical 1080×1920, horizontal 1920×1080, square 1080×1080.",
  },
  {
    name: "catalog",
    kind: "utilitário",
    file: "src/motion/catalog.ts",
    description: "Este catálogo.",
  },
];
