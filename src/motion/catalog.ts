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
      "Durações em segundos: flash 2q, micro 3q, fast 5q, swap 6q, base 7q, dissolve 9q, reveal 10q, enter 16q, hold 1s, scene 2.5s, outro 4s.",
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
    name: "MatchCut",
    kind: "camada",
    file: "src/motion/layers/MatchCut.tsx",
    description:
      "Metamorfose por corte casado: antes → depois na mesma pose, com flash em negativo (ciano, bordas brilhantes) ou dissolve com brilho quente.",
    props: [
      "before",
      "after",
      "at",
      "variant",
      "duration",
      "tint",
      "glow",
      "veil",
      "bloomColor",
      "intensity",
      "speed",
    ],
    example:
      '<MatchCut at={1.1} before={<Real />} after={<Transformado />} variant="negativo" />',
  },
  {
    name: "Sway",
    kind: "camada",
    file: "src/motion/life/Sway.tsx",
    description:
      "Oscilação orgânica em torno de um pivô (respiração, aceno, mão que ergue): escala, rotação e deslocamento sutis para dar vida a imagens paradas.",
    props: [
      "pivot",
      "period",
      "phase",
      "scale",
      "vertical",
      "rotate",
      "x",
      "y",
      "delay",
      "speed",
      "intensity",
    ],
    example:
      "<Sway pivot={[0.5, 1]} period={3.6} scale={0.006} vertical>…</Sway>",
  },
  {
    name: "FlickerLights",
    kind: "camada",
    file: "src/motion/life/FlickerLights.tsx",
    description:
      "Halos de vela/lamparina que tremulam (mistura screen, ruído determinístico) em pontos dados.",
    props: [
      "lights[{x, y, size, color, strength}]",
      "flicker",
      "speed",
      "intensity",
      "seed",
    ],
    example: "<FlickerLights lights={[{ x: 0.2, y: 0.3, size: 70 }]} />",
  },
  {
    name: "DustMotes",
    kind: "camada",
    file: "src/motion/life/DustMotes.tsx",
    description:
      "Poeira flutuando na luz: partículas pequenas e desfocadas que sobem e cintilam devagar.",
    props: [
      "count",
      "area",
      "size",
      "rise",
      "color",
      "opacity",
      "speed",
      "seed",
    ],
    example: "<DustMotes area={[0, 0, 0.6, 0.7]} count={40} />",
  },
  {
    name: "WordCaptions",
    kind: "componente",
    file: "src/motion/text/WordCaptions.tsx",
    description:
      "Legenda corrida sincronizada com a fala: blocos curtos que trocam rápido, cada palavra nasce quando é dita; palavras-chave numa segunda fonte.",
    props: [
      "words[{w, s, e}]",
      "font",
      "emphasisFont",
      "emphasis",
      "maxWords",
      "linger",
      "y",
      "maxWidth",
      "duration",
      "easing",
      "rise",
      "offset",
      "speed",
    ],
    example:
      '<WordCaptions words={palavras} font={{ family: "Archivo", weight: 900, stretch: 125, size: 72, color: "#F5E663", uppercase: true }} />',
  },
  {
    name: "KenBurns",
    kind: "camada",
    file: "src/motion/layers/KenBurns.tsx",
    description:
      "Zoom e pan lentos sobre imagem parada (pintura/foto), de um ponto de foco a outro, sempre cobrindo o quadro.",
    props: [
      "src",
      "width",
      "height",
      "from{x, y, zoom}",
      "to",
      "duration",
      "delay",
      "easing",
    ],
    example:
      "<KenBurns src={img} width={5076} height={2645} from={{ x: 0.5, y: 0.45, zoom: 1 }} to={{ x: 0.5, y: 0.4, zoom: 1.2 }} duration={3} />",
  },
  {
    name: "loadLocalFont",
    kind: "utilitário",
    file: "src/motion/fonts.ts",
    description:
      "Carrega uma fonte de public/ (woff2/ttf) com delayRender, para legendas renderizarem já na fonte certa.",
    example:
      'loadLocalFont({ family: "Archivo", url: staticFile("producoes/_fontes/archivo-900.woff2"), weight: "900", stretch: "125%" })',
  },
  {
    name: "GlassCard",
    kind: "componente",
    file: "src/motion/ui/GlassCard.tsx",
    description:
      "Card de vidro em 3D: entra girando em perspectiva (rotateX + profundidade), flutua de leve e sai recuando.",
    props: [
      "width",
      "height",
      "x",
      "y",
      "radius",
      "tiltX",
      "tiltY",
      "delay",
      "duration",
      "fromRotate",
      "fromZ",
      "exitAt",
      "float",
      "top",
      "bottom",
      "border",
      "glow",
    ],
    example:
      "<GlassCard width={520} height={300} x={0.28} y={0.45} delay={1}>…</GlassCard>",
  },
  {
    name: "Typewriter",
    kind: "componente",
    file: "src/motion/ui/Typewriter.tsx",
    description:
      "Texto digitado com cursor; *destaque* na cor de acento e ~trecho~ riscado em strikeAt.",
    props: [
      "text",
      "delay",
      "cps",
      "size",
      "font",
      "weight",
      "italic",
      "color",
      "highlightColor",
      "caret",
      "strikeAt",
      "exitAt",
      "align",
      "maxWidth",
    ],
    example: '<Typewriter text="Ouça com os *amigos*" delay={0.5} />',
  },
  {
    name: "PillButton",
    kind: "componente",
    file: "src/motion/ui/PillButton.tsx",
    description:
      "Botão em pílula que surge, recebe clique e dispara anéis (ou inunda a tela com flood).",
    props: [
      "label",
      "icon",
      "x",
      "y",
      "delay",
      "pressAt",
      "flood",
      "exitAt",
      "size",
      "color",
      "textColor",
      "outline",
    ],
    example: '<PillButton label="Iniciar" delay={0.3} pressAt={1.2} flood />',
  },
  {
    name: "ParticleBurst",
    kind: "componente",
    file: "src/motion/ui/ParticleBurst.tsx",
    description:
      "Explosão de estilhaços a partir de um ponto, com check animado e rótulo opcionais.",
    props: [
      "at",
      "x",
      "y",
      "count",
      "radius",
      "duration",
      "color",
      "check",
      "label",
      "seed",
    ],
    example: '<ParticleBurst at={2} label="Adicionado" />',
  },
  {
    name: "CardStack3D",
    kind: "componente",
    file: "src/motion/ui/CardStack3D.tsx",
    description:
      "Lista de cards (capa, título, subtítulo, selo) em cascata, rolando em perspectiva 3D.",
    props: [
      "rows[{title, subtitle, img, tag, active}]",
      "x",
      "y",
      "width",
      "rowHeight",
      "gap",
      "delay",
      "stagger",
      "scrollFrom",
      "scrollTo",
      "scrollAt",
      "rotateX",
      "rotateY",
      "exitAt",
      "accent",
    ],
    example: "<CardStack3D rows={linhas} scrollTo={3} scrollAt={[1, 2]} />",
  },
  {
    name: "AvatarGroup",
    kind: "componente",
    file: "src/motion/ui/AvatarGroup.tsx",
    description:
      "Pílula com rostos sobrepostos que entram um a um, contador e rótulo.",
    props: [
      "avatars[{src, x, y, zoom}]",
      "count",
      "label",
      "x",
      "y",
      "size",
      "delay",
      "stagger",
      "exitAt",
      "accent",
    ],
    example:
      '<AvatarGroup avatars={rostos} count="12" label="irmãos" delay={1} />',
  },
  {
    name: "Thumb",
    kind: "utilitário",
    file: "src/motion/ui/Thumb.tsx",
    description:
      "Recorte de imagem (foco + zoom) em quadro arredondado ou circular.",
    props: ["img{src, x, y, zoom}", "size", "radius", "border"],
  },
  // ------------------------------------------------------------ 3D real
  {
    name: "Stage3D",
    kind: "camada",
    file: "src/motion/three/Stage3D.tsx",
    description:
      "Palco three.js transparente do tamanho do vídeo, com ambiente para metais, luz-chave quente e câmera por props. Anime a câmera mudando as props.",
    props: ["camera", "lookAt", "fov", "keyColor", "intensity", "envIntensity"],
    example:
      "<Stage3D camera={[0, 0, 8]}><Chalice3D rotation={[0, t, 0]} /></Stage3D>",
  },
  {
    name: "Chalice3D",
    kind: "componente",
    file: "src/motion/three/Chalice3D.tsx",
    description:
      "Cálice 3D de metal (torno) com vinho. Usar dentro de Stage3D.",
    props: ["position", "rotation", "scale", "color", "roughness", "wine"],
  },
  {
    name: "Cross3D",
    kind: "componente",
    file: "src/motion/three/Cross3D.tsx",
    description:
      "Cruz 3D extrudada com chanfro, madeira ou ouro, com brilho próprio opcional.",
    props: ["position", "rotation", "scale", "material", "glow"],
  },
  {
    name: "Bread3D",
    kind: "componente",
    file: "src/motion/three/Bread3D.tsx",
    description: "Pão 3D procedural (esfera deformada com relevo e cortes).",
    props: ["position", "rotation", "scale"],
  },
  {
    name: "Tile3D",
    kind: "componente",
    file: "src/motion/three/Tile3D.tsx",
    description:
      "Bloco 3D arredondado e metálico com rótulo na face (ícones flutuantes, ref-001).",
    props: [
      "label",
      "width",
      "height",
      "color",
      "textColor",
      "font",
      "position",
      "rotation",
      "scale",
    ],
  },
  // ------------------------------------------------------------ áudio
  {
    name: "SoundCues",
    kind: "camada",
    file: "src/motion/audio/SoundCues.tsx",
    description:
      "Trilha de efeitos sonoros: lista de deixas {src, at (s), volume, duration}.",
    props: ["cues", "gain"],
    example:
      '<SoundCues cues={[{ src: staticFile("sfx/whoosh.wav"), at: 2.5 }]} />',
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
