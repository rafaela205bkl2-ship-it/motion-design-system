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
export { ExtrudedText } from "./text/ExtrudedText";
export type { ExtrudedTextProps } from "./text/ExtrudedText";
export { RollingNumber, formatNumber } from "./text/RollingNumber";
export type { RollingNumberProps } from "./text/RollingNumber";
export {
  AccentedText,
  capTopFromMetrics,
  hasAccents,
} from "./text/SyntheticAccents";
export type { AccentConfig } from "./text/SyntheticAccents";

// Objetos
export { ObjectEnter } from "./object/ObjectEnter";
export type {
  ObjectEnterProps,
  ObjectMotion,
  EnterFrom,
} from "./object/ObjectEnter";
export { Extrude3D } from "./object/Extrude3D";
export type { Extrude3DProps } from "./object/Extrude3D";
export { ChatBubble, TypingDots, NotificationBadge } from "./object/ChatBubble";
export type { ChatBubbleProps } from "./object/ChatBubble";
export { PhoneFrame } from "./object/PhoneFrame";
export type { PhoneFrameProps } from "./object/PhoneFrame";
export { AnalogClock } from "./object/AnalogClock";
export type { AnalogClockProps } from "./object/AnalogClock";
export { UnitGrid } from "./object/UnitGrid";
export type { UnitGridProps } from "./object/UnitGrid";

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
export { CameraRig } from "./layers/CameraRig";
export type {
  CameraRigProps,
  CameraPunch,
  CameraShake,
  CameraMove,
} from "./layers/CameraRig";
export { Halftone } from "./layers/Halftone";
export type { HalftoneProps } from "./layers/Halftone";
export { Burst } from "./layers/Burst";
export type { BurstProps } from "./layers/Burst";
export { RayBurst } from "./layers/RayBurst";
export type { RayBurstProps } from "./layers/RayBurst";
export { GodRays } from "./layers/GodRays";
export type { GodRaysProps } from "./layers/GodRays";

// Layout responsivo (da base existente)
export { useLayout, getFormat, FORMATS } from "../lib/layout";
export type { FormatName, PerFormat } from "../lib/layout";
