/**
 * Bread3D — pão 3D (esfera deformada com relevo e cortes).
 *
 * O quê: o pão da Ceia como objeto 3D com textura procedural (sem imagem).
 * Por quê: par do Chalice3D nas cenas de comunhão. Criado para
 * ceia-do-senhor-motion.
 */
import React, { useMemo } from "react";
import { SphereGeometry, Vector3 } from "three";
import type { Object3DProps } from "./Chalice3D";

export const Bread3D: React.FC<Object3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const geo = useMemo(() => {
    const g = new SphereGeometry(1, 96, 64);
    const p = g.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // achata a base, abaula o topo e marca três cortes
      const corte =
        v.y > 0.2 ? 0.06 * Math.max(0, Math.cos(v.x * 9) - 0.7) * 3 * v.y : 0;
      const ruido =
        0.025 * Math.sin(v.x * 13 + v.z * 7) * Math.cos(v.y * 11 - v.z * 5);
      const r = 1 + ruido - corte;
      p.setXYZ(
        i,
        v.x * 1.25 * r,
        Math.max(-0.25, v.y * 0.62 * r),
        v.z * 0.9 * r,
      );
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <mesh geometry={geo}>
        <meshStandardMaterial
          color="#9A5A24"
          roughness={0.85}
          metalness={0}
          envMapIntensity={0.35}
        />
      </mesh>
    </group>
  );
};
