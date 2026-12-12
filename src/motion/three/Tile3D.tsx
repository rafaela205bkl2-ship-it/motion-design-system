/**
 * Tile3D — ladrilho 3D arredondado e brilhante com um rótulo na face.
 *
 * O quê: bloco de cantos arredondados (extrusão com chanfro) com texto
 * desenhado em textura. Por quê: ícones 3D flutuando ao redor do assunto,
 * observados em ref-001 (16,0–17,0 s: blocos com ícones orbitando o texto).
 * Criado para ceia-do-senhor-motion.
 */
import React, { useMemo } from "react";
import { CanvasTexture, ExtrudeGeometry, Shape, SRGBColorSpace } from "three";
import type { Object3DProps } from "./Chalice3D";

export type Tile3DProps = Object3DProps & {
  readonly label: string;
  /** Largura/altura do bloco (unidades de cena). */
  readonly width?: number;
  readonly height?: number;
  readonly color?: string;
  readonly textColor?: string;
  readonly font?: string;
};

export const Tile3D: React.FC<Tile3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label,
  width = 2.4,
  height = 0.8,
  color = "#E2B14E",
  textColor = "#1A120A",
  font = "Archivo Expanded",
}) => {
  const geo = useMemo(() => {
    const r = Math.min(width, height) * 0.48;
    const w = width / 2 - r * 0.2;
    const h = height / 2 - r * 0.2;
    const rr = Math.min(r, h);
    const s = new Shape();
    s.moveTo(-w + rr, -h);
    s.lineTo(w - rr, -h);
    s.quadraticCurveTo(w, -h, w, -h + rr);
    s.lineTo(w, h - rr);
    s.quadraticCurveTo(w, h, w - rr, h);
    s.lineTo(-w + rr, h);
    s.quadraticCurveTo(-w, h, -w, h - rr);
    s.lineTo(-w, -h + rr);
    s.quadraticCurveTo(-w, -h, -w + rr, -h);
    const g = new ExtrudeGeometry(s, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 6,
      curveSegments: 24,
    });
    g.translate(0, 0, -0.11);
    return g;
  }, [width, height]);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    const k = 256;
    c.width = Math.round(width * k);
    c.height = Math.round(height * k);
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${Math.round(height * k * 0.38)}px "${font}"`;
      ctx.fillText(label, c.width / 2, c.height / 2 + height * k * 0.03);
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [label, width, height, textColor, font]);
  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      scale={scale}
    >
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.2]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};
