// Biblioteca de motion design — ponto único de importação.

// Tokens, curvas e temas
export * from "./tokens";
export {
  easings,
  resolveEasing,
  overshootProgress,
  dampingForOvershoot,
} from "./easing";
export type { EasingName, EasingInput } from "./easing";
export * from "./themes";
export {
  MotionProvider,
  useMotion,
  useProgress,
  progressAt,
} from "./MotionProvider";
export type { TimeValue } from "./MotionProvider";

// Presets nomeados
export {
  textPresets,
  objectPresets,
  transitionPreset,
  TRANSITION_PRESETS,
} from "./presets";
export type {
  TextPresetName,
  ObjectPresetName,
  TransitionPresetName,
} from "./presets";

// Catálogo consultável (o que existe e como usar)
export { catalog } from "./catalog";
export type { CatalogEntry } from "./catalog";

// Texto
export { TextReveal, getRevealDuration } from "./text/TextReveal";
export type {
  TextRevealProps,
  RevealDirection,
  RevealState,
} from "./text/TextReveal";
export { TextSwap } from "./text/TextSwap";
export type { TextSwapProps, TextSwapItem } from "./text/TextSwap";

// Objetos
export { ObjectEnter } from "./object/ObjectEnter";
export type {
  ObjectEnterProps,
  ObjectMotion,
  EnterFrom,
} from "./object/ObjectEnter";

// Transições
export { radialReveal } from "./transitions/radialReveal";
export type { RadialRevealProps } from "./transitions/radialReveal";
export { blurDissolve } from "./transitions/blurDissolve";
export type { BlurDissolveProps } from "./transitions/blurDissolve";
export { motionTiming, transitionFrames } from "./transitions/timing";

// Camadas
export { Layer } from "./layers/Layer";
export type { LayerProps } from "./layers/Layer";
export { Backdrop } from "./layers/Backdrop";
export type { BackdropProps, Glow } from "./layers/Backdrop";
export { KineticType } from "./layers/KineticType";
export type { KineticTypeProps } from "./layers/KineticType";
export { ColorBloom } from "./layers/ColorBloom";
export type { ColorBloomProps, BloomStep } from "./layers/ColorBloom";
export { MatchCut } from "./layers/MatchCut";
export type { MatchCutProps, MatchCutVariant } from "./layers/MatchCut";

// Vida em imagens paradas
export { Sway } from "./life/Sway";
export type { SwayProps } from "./life/Sway";
export { FlickerLights } from "./life/FlickerLights";
export type { FlickerLightsProps, FlickerLight } from "./life/FlickerLights";
export { DustMotes } from "./life/DustMotes";
export type { DustMotesProps } from "./life/DustMotes";

// Legenda, imagens paradas e fontes locais
export { WordCaptions } from "./text/WordCaptions";
export type {
  WordCaptionsProps,
  CaptionWord,
  CaptionFont,
} from "./text/WordCaptions";
export { KenBurns } from "./layers/KenBurns";
export type { KenBurnsProps, KenBurnsFrame } from "./layers/KenBurns";
export { loadLocalFont } from "./fonts";

// Motion de interface em 3D
export { GlassCard } from "./ui/GlassCard";
export type { GlassCardProps } from "./ui/GlassCard";
export { Typewriter } from "./ui/Typewriter";
export type { TypewriterProps } from "./ui/Typewriter";
export { PillButton } from "./ui/PillButton";
export type { PillButtonProps } from "./ui/PillButton";
export { ParticleBurst } from "./ui/ParticleBurst";
export type { ParticleBurstProps } from "./ui/ParticleBurst";
export { CardStack3D } from "./ui/CardStack3D";
export type { CardStack3DProps, StackRow } from "./ui/CardStack3D";
export { AvatarGroup } from "./ui/AvatarGroup";
export type { AvatarGroupProps } from "./ui/AvatarGroup";
export { Thumb } from "./ui/Thumb";
export type { ThumbSource } from "./ui/Thumb";
export type { LocalFont } from "./fonts";

// Layout responsivo (da base existente)
export { useLayout, getFormat, FORMATS } from "../lib/layout";
export type { FormatName, PerFormat } from "../lib/layout";

// 3D real (three.js) — palco, objetos
export { Stage3D } from "./three/Stage3D";
export type { Stage3DProps } from "./three/Stage3D";
export { Chalice3D } from "./three/Chalice3D";
export type { Chalice3DProps, Object3DProps } from "./three/Chalice3D";
export { Cross3D } from "./three/Cross3D";
export type { Cross3DProps } from "./three/Cross3D";
export { Bread3D } from "./three/Bread3D";
export { Tile3D } from "./three/Tile3D";
export type { Tile3DProps } from "./three/Tile3D";

// áudio
export { SoundCues } from "./audio/SoundCues";
export type { SoundCue } from "./audio/SoundCues";
