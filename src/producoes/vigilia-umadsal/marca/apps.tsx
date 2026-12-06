/**
 * Ícones citados na locução: Instagram, WhatsApp e ícones de interface.
 *
 * Instagram e WhatsApp entram como recursos NARRATIVOS (a fala cita os apps),
 * desenhados com a aparência e proporção dos logotipos oficiais, sem competir
 * com a identidade da vigília. Ícones de interface: traçados do Material Icons
 * (licença Apache 2.0).
 */
import React from "react";
import { EXTERNO } from "../identidade";

/** Ícone do app Instagram: quadrado arredondado com gradiente + câmera. */
export const InstagramIcon: React.FC<{ readonly size: number; readonly id?: string }> = ({
  size,
  id = "ig",
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <radialGradient id={`${id}-g`} cx="0.28" cy="1.05" r="1.25">
        <stop offset="0" stopColor="#FFDD55" />
        <stop offset="0.12" stopColor="#FFDD55" />
        <stop offset="0.45" stopColor="#FF543E" />
        <stop offset="0.7" stopColor="#C837AB" />
        <stop offset="1" stopColor="#5851DB" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="100" height="100" rx="24" fill={`url(#${id}-g)`} />
    <rect x="21" y="21" width="58" height="58" rx="17" fill="none" stroke="#fff" strokeWidth="7" />
    <circle cx="50" cy="50" r="14" fill="none" stroke="#fff" strokeWidth="7" />
    <circle cx="67.5" cy="32.5" r="4.4" fill="#fff" />
  </svg>
);

const HANDSET =
  "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z";

/** Ícone do WhatsApp: balão verde com contorno branco e telefone. */
export const WhatsAppIcon: React.FC<{ readonly size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M50 6 C25.7 6 6 25.7 6 50 c0 8.2 2.3 15.9 6.2 22.5 L6 94 l22.2-5.9 C34.6 91.9 42.1 94 50 94 c24.3 0 44-19.7 44-44 S74.3 6 50 6 Z"
      fill={EXTERNO.whatsapp}
    />
    <path
      d="M50 14 C30.1 14 14 30.1 14 50 c0 7.5 2.3 14.4 6.2 20.2 L16.5 84 l14.3-3.8 C36.4 83.9 43 86 50 86 c19.9 0 36-16.1 36-36 S69.9 14 50 14 Z"
      fill="none"
      stroke="#fff"
      strokeWidth="5"
    />
    <g transform="translate(29 28) scale(1.75)">
      <path d={HANDSET} fill="#fff" />
    </g>
  </svg>
);

/** Ícones de interface (Material Icons, Apache 2.0). */
const PATHS = {
  heart:
    "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
  bell: "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
  comment:
    "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z",
  phone: HANDSET,
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  send: "M2.01 21L23 12 2.01 3 2 10l15 2-15 2z",
  person:
    "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  arrowUp: "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",
} as const;

export type IconeNome = keyof typeof PATHS;

export const Icone: React.FC<{
  readonly nome: IconeNome;
  readonly size: number;
  readonly color: string;
  readonly style?: React.CSSProperties;
}> = ({ nome, size, color, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style}>
    <path d={PATHS[nome]} fill={color} />
  </svg>
);

/** Ícone em "botão" redondo (curtida, notificação…). */
export const IconeBolha: React.FC<{
  readonly nome: IconeNome;
  readonly size: number;
  readonly fundo: string;
  readonly cor?: string;
}> = ({ nome, size, fundo, cor = "#fff" }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: fundo,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(0,0,0,0.3)`,
    }}
  >
    <Icone nome={nome} size={size * 0.58} color={cor} />
  </div>
);
