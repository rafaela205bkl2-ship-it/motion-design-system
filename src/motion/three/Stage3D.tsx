/**
 * Stage3D — palco 3D real (three.js via @remotion/three) com luz de estúdio.
 *
 * O quê: um ThreeCanvas transparente do tamanho do vídeo, com mapa de
 * ambiente (RoomEnvironment) para metais brilharem, luz-chave quente, luz de
 * recorte e câmera posicionada por props (anime a câmera mudando as props a
 * cada quadro). Por quê: referências de "motion 3D" (ref-001, objetos 3D
 * brilhantes flutuando; ref-002, produto herói com peso) pedem volume e
 * reflexo reais, que CSS 3D não entrega. Criado para a produção
 * ceia-do-senhor-motion.
 *
 * Tudo é derivado do quadro atual: não use useFrame dentro do palco.
 */
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { useVideoConfig } from "remotion";
import { PMREMGenerator, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Stage3DProps = {
  readonly children: React.ReactNode;
  /** Posição da câmera (unidades de cena). */
  readonly camera?: readonly [number, number, number];
  /** Ponto para onde a câmera olha. */
  readonly lookAt?: readonly [number, number, number];
  readonly fov?: number;
  /** Cor da luz-chave (quente por padrão). */
  readonly keyColor?: string;
  /** Intensidade geral das luzes (1 = padrão). */
  readonly intensity?: number;
  /** Intensidade do reflexo do ambiente nos materiais. */
  readonly envIntensity?: number;
  readonly style?: React.CSSProperties;
};

const Rig: React.FC<{
  camera: readonly [number, number, number];
  lookAt: readonly [number, number, number];
  fov: number;
  envIntensity: number;
}> = ({ camera, lookAt, fov, envIntensity }) => {
  const { camera: cam, gl, scene } = useThree();
  const env = useMemo(() => {
    const pm = new PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = envIntensity;
  }, [scene, env, envIntensity]);
  useLayoutEffect(() => {
    cam.position.set(camera[0], camera[1], camera[2]);
    cam.lookAt(new Vector3(lookAt[0], lookAt[1], lookAt[2]));
    if ("fov" in cam) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }, [cam, camera, lookAt, fov]);
  return null;
};

export const Stage3D: React.FC<Stage3DProps> = ({
  children,
  camera = [0, 0, 8],
  lookAt = [0, 0, 0],
  fov = 30,
  keyColor = "#FFD9A0",
  intensity = 1,
  envIntensity = 0.9,
  style,
}) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, ...style }}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov, position: [camera[0], camera[1], camera[2]] }}
    >
      <Rig
        camera={camera}
        lookAt={lookAt}
        fov={fov}
        envIntensity={envIntensity}
      />
      <ambientLight intensity={0.25 * intensity} color="#FFE8C8" />
      <directionalLight
        position={[4, 5, 6]}
        intensity={2.2 * intensity}
        color={keyColor}
      />
      <directionalLight
        position={[-6, 2, -4]}
        intensity={1.6 * intensity}
        color="#FFB060"
      />
      <pointLight
        position={[0, -3, 4]}
        intensity={6 * intensity}
        color="#FF9A3C"
      />
      {children}
    </ThreeCanvas>
  );
};
