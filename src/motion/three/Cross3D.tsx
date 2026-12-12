/**
 * Cross3D — cruz 3D extrudada com chanfro (madeira ou ouro).
 *
 * O quê: objeto simbólico com volume real, para cenas de sacrifício e
 * ressurreição. Por quê: substitui pinturas por um objeto 3D próprio,
 * no estilo "objeto herói" (ref-002). Criado para ceia-do-senhor-motion.
 */
import React, { useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";
import type { Object3DProps } from "./Chalice3D";

export type Cross3DProps = Object3DProps & {
  readonly material?: "madeira" | "ouro";
  /** Brilho próprio (0–1), para a cena de ressurreição. */
  readonly glow?: number;
};

export const Cross3D: React.FC<Cross3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  material = "madeira",
  glow = 0,
}) => {
  const geo = useMemo(() => {
    const w = 0.22; // meia largura das traves
    const s = new Shape();
    s.moveTo(-w, -1.6);
    s.lineTo(w, -1.6);
    s.lineTo(w, 0.55 - w);
    s.lineTo(0.85, 0.55 - w);
    s.lineTo(0.85, 0.55 + w);
    s.lineTo(w, 0.55 + w);
    s.lineTo(w, 1.3);
    s.lineTo(-w, 1.3);
    s.lineTo(-w, 0.55 + w);
    s.lineTo(-0.85, 0.55 + w);
    s.lineTo(-0.85, 0.55 - w);
    s.lineTo(-w, 0.55 - w);
    s.closePath();
    const g = new ExtrudeGeometry(s, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    g.center();
    return g;
  }, []);
  const ouro = material === "ouro";
  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={ouro ? "#E2B14E" : "#3E2412"}
          metalness={ouro ? 1 : 0.05}
          roughness={ouro ? 0.22 : 0.62}
          envMapIntensity={ouro ? 1 : 0.3}
          emissive={ouro ? "#FFB347" : "#FF9A3C"}
          emissiveIntensity={glow}
        />
      </mesh>
    </group>
  );
};
