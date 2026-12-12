/**
 * Chalice3D — cálice 3D de metal (torno/LatheGeometry) com vinho dentro.
 *
 * O quê: objeto herói para cenas de Santa Ceia. Posição, rotação e escala
 * vêm por props (anime-as no componente pai a partir do quadro). Por quê:
 * "produto herói com peso" (ref-002, 0,07–0,55 s) e objetos 3D brilhantes
 * (ref-001). Criado para a produção ceia-do-senhor-motion.
 */
import React, { useMemo } from "react";
import { DoubleSide, LatheGeometry, Vector2 } from "three";

export type Object3DProps = {
  readonly position?: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: number;
};

export type Chalice3DProps = Object3DProps & {
  readonly color?: string;
  readonly roughness?: number;
  /** Cor do vinho; null para cálice vazio. */
  readonly wine?: string | null;
};

// Perfil do cálice (raio, altura), de baixo para cima. Altura total ≈ 2,4.
const PERFIL: [number, number][] = [
  [0, -1.2],
  [0.62, -1.2],
  [0.66, -1.15],
  [0.6, -1.08],
  [0.3, -1.0],
  [0.12, -0.85],
  [0.09, -0.5],
  [0.16, -0.38],
  [0.09, -0.28],
  [0.08, -0.05],
  [0.2, 0.05],
  [0.42, 0.18],
  [0.6, 0.42],
  [0.7, 0.75],
  [0.74, 1.1],
  [0.76, 1.2],
  [0.72, 1.2],
  [0.69, 1.08],
  [0.65, 0.76],
  [0.55, 0.45],
  [0.36, 0.22],
  [0.0, 0.12],
];

export const Chalice3D: React.FC<Chalice3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = "#E2B14E",
  roughness = 0.2,
  wine = "#5A0F14",
}) => {
  const geo = useMemo(
    () =>
      new LatheGeometry(
        PERFIL.map(([r, y]) => new Vector2(r, y)),
        96,
      ),
    [],
  );
  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={color}
          metalness={1}
          roughness={roughness}
          side={DoubleSide}
        />
      </mesh>
      {wine ? (
        <mesh position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.66, 64]} />
          <meshStandardMaterial color={wine} metalness={0.2} roughness={0.08} />
        </mesh>
      ) : null}
    </group>
  );
};
