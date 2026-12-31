/**
 * Plantio em 3D: a mão de um homem semeia, cobre, rega e cuida, e a planta
 * cresce do broto à árvore.
 *
 * Cada uso é um trecho da mesma história: `growth={[de, até]}` diz quanto a
 * planta cresce na cena, então cenas intercaladas com vídeo continuam de onde
 * a anterior parou. Tempo em segundos; ritmo segue o tema.
 *
 * Renderização: precisa de WebGL. Sem GPU, use `--gl=swangle`.
 */
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  random,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { progressAt, useMotion } from "../MotionProvider";
import type { EasingInput } from "../easing";
import {
  applyPose,
  handPoses,
  loadHand,
  mixPose,
  type HandPose,
  type HandRig,
} from "./handRig";
import {
  buildLeafGeometry,
  buildPlant,
  plantAt,
  plantHeight,
} from "./plantModel";

export type PlantingAction =
  | "semear"
  | "cobrir"
  | "regar"
  | "cuidar"
  | "nenhuma";

export type PlantingSceneProps = {
  /** O que a mão faz nesta cena. */
  readonly action?: PlantingAction;
  /** Crescimento da planta no início e no fim (0 = semente, 1 = árvore). */
  readonly growth?: [number, number];
  /** Início e duração do crescimento, em segundos. */
  readonly growthDelay?: number;
  readonly growthDuration?: number;
  readonly easing?: EasingInput;
  /** Início da ação da mão, em segundos. */
  readonly delay?: number;
  /** Multiplica a velocidade da mão. */
  readonly speed?: number;
  /** Altura visível da cena, em unidades (a mão tem ~1,9). [início, fim] */
  readonly view?: [number, number];
  /** Posição do chão na tela (0 = topo, 1 = base), fixa ou [início, fim]. */
  readonly groundAt?: number | [number, number];
  readonly skin?: string;
  readonly sleeve?: string;
  readonly leafColors?: [string, string];
};

const HAND_SCALE = 10;

/** Perfil do punho e da manga (raio, altura), com dobra e leve franzido. */
const CUFF = (
  [
    [0.0318, -0.022],
    [0.0345, -0.0235],
    [0.0355, -0.021],
    [0.0358, 0.0],
    [0.0362, 0.022],
    [0.035, 0.0245],
    [0.0375, 0.03],
    [0.0405, 0.05],
    [0.0402, 0.08],
    [0.043, 0.12],
    [0.0425, 0.17],
    [0.047, 0.24],
    [0.052, 0.5],
  ] as const
).map(([x, y]) => new THREE.Vector2(x, y));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Relevo: ondulação + cova (soil < 0) ou montinho (soil > 0). */
const groundY = (x: number, z: number, soil: number) => {
  const r = Math.hypot(x, z);
  const n =
    Math.sin(x * 2.1 + z * 0.7) * 0.035 +
    Math.sin(z * 3.3 - x * 1.1) * 0.025 +
    Math.sin(x * 7.7) * Math.cos(z * 6.9) * 0.014 +
    Math.sin(x * 17.3 + z * 5.1) * Math.sin(z * 15.1) * 0.008;
  const hole = Math.max(0, -soil);
  const mound = Math.max(0, soil);
  return (
    n * Math.min(1, 0.25 + r) -
    hole * 0.3 * Math.exp(-((r / 0.27) ** 2)) +
    hole * 0.1 * Math.exp(-(((r - 0.52) / 0.17) ** 2)) +
    mound * 0.15 * Math.exp(-((r / 0.55) ** 2))
  );
};

const RINGS = 90;
const SEG = 120;

const Ground: React.FC<{
  readonly soil: number;
  readonly wet: number;
  readonly grass: number;
}> = ({ soil, wet, grass }) => {
  const geo = useMemo(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const dry = new THREE.Color("#5e4532");
    const dark = new THREE.Color("#30201a");
    const green = new THREE.Color("#5f8a3c");
    const c = new THREE.Color();
    for (let i = 0; i <= RINGS; i++) {
      const r = 26 * Math.pow(i / RINGS, 2.3);
      for (let j = 0; j <= SEG; j++) {
        const a = (j / SEG) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        pos.push(x, groundY(x, z, soil), z);
        const v = random(`g${i}-${j % SEG}`);
        c.copy(dry).lerp(dark, 0.25 + v * 0.45);
        c.lerp(dark, wet * 0.75 * Math.exp(-((r / 0.8) ** 2)));
        c.lerp(green, grass * ss(1.2, 5, r) * (0.75 + v * 0.25));
        col.push(c.r, c.g, c.b, 1 - ss(7, 19, r));
      }
    }
    for (let i = 0; i < RINGS; i++)
      for (let j = 0; j < SEG; j++) {
        const a = i * (SEG + 1) + j;
        const b = a + SEG + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [soil, wet, grass]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors transparent roughness={1} />
    </mesh>
  );
};

type Item = { m: THREE.Matrix4; c: THREE.Color };

/** InstancedMesh a partir de uma lista de matrizes e cores. */
const Instances: React.FC<{
  readonly items: Item[];
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.Material;
  readonly max: number;
  readonly shadow?: boolean;
}> = ({ items, geometry, material, max, shadow = true }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(geometry, material, max);
    im.frustumCulled = false;
    im.castShadow = shadow;
    im.receiveShadow = true;
    im.setColorAt(0, new THREE.Color("#ffffff"));
    return im;
  }, [geometry, material, max, shadow]);
  useLayoutEffect(() => {
    const n = Math.min(items.length, max);
    for (let i = 0; i < n; i++) {
      mesh.setMatrixAt(i, items[i].m);
      mesh.setColorAt(i, items[i].c);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items, max, mesh]);
  return <primitive object={mesh} />;
};

const place = (
  x: number,
  y: number,
  z: number,
  rot: [number, number, number],
  s: [number, number, number],
) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(...s),
  );

const Clods: React.FC<{ readonly soil: number; readonly wet: number }> = ({
  soil,
  wet,
}) => {
  const geometry = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 1 }),
    [],
  );
  const items = useMemo(
    () =>
      Array.from({ length: 1500 }, (_, i): Item => {
        const near = i < 900;
        const r = near
          ? 0.3 + 2.6 * Math.pow(random(`cr${i}`), 0.8)
          : 2 + 9 * random(`cr${i}`);
        const a = random(`ca${i}`) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const s = 0.012 + 0.055 * Math.pow(random(`cs${i}`), 3);
        const c = new THREE.Color("#6d5039").lerp(
          new THREE.Color("#2c1d15"),
          random(`cc${i}`) * 0.8 + wet * 0.2,
        );
        return {
          m: place(
            x,
            groundY(x, z, soil) + s * 0.3,
            z,
            [random(`x${i}`) * 6, random(`y${i}`) * 6, 0],
            [s * 1.3, s * 0.85, s],
          ),
          c,
        };
      }),
    [soil, wet],
  );
  return (
    <Instances
      items={items}
      geometry={geometry}
      material={material}
      max={1500}
    />
  );
};

const Grass: React.FC<{ readonly amount: number; readonly time: number }> = ({
  amount,
  time,
}) => {
  const geometry = useMemo(() => {
    const g = new THREE.ConeGeometry(0.03, 1, 4, 3);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    [],
  );
  const items = useMemo(() => {
    const out: Item[] = [];
    for (let i = 0; i < 5200; i++) {
      const r = 1.1 + 13 * Math.pow(random(`gr${i}`), 0.75);
      const k = amount * ss(1, 3.2, r) * (0.5 + random(`gk${i}`));
      if (k < 0.05) continue;
      const a = random(`ga${i}`) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const h = 0.42 * k;
      out.push({
        m: place(
          x,
          groundY(x, z, 0) - 0.02,
          z,
          [
            (random(`gx${i}`) - 0.5) * 0.7,
            0,
            (random(`gz${i}`) - 0.5) * 0.7 + Math.sin(time * 1.6 + x) * 0.07,
          ],
          [1, h, 1],
        ),
        c: new THREE.Color("#4d7a30").lerp(
          new THREE.Color("#a3c25c"),
          random(`gc${i}`),
        ),
      });
    }
    return out;
  }, [amount, time]);
  return (
    <Instances
      items={items}
      geometry={geometry}
      material={material}
      max={5200}
      shadow={false}
    />
  );
};

const PLANT = buildPlant();

const Plant: React.FC<{
  readonly growth: number;
  readonly time: number;
  readonly base: number;
  readonly colors: [string, string];
}> = ({ growth, time, base, colors }) => {
  const state = useMemo(() => plantAt(PLANT, growth, time), [growth, time]);
  useEffect(() => () => state.wood.dispose(), [state]);
  const geometry = useMemo(() => buildLeafGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        side: THREE.DoubleSide,
        roughness: 0.55,
        sheen: 0.4,
        sheenColor: new THREE.Color("#d9f0a0"),
        // luz atravessando a folha
        emissive: new THREE.Color("#2f5a12"),
        emissiveIntensity: 0.35,
      }),
    [],
  );
  const [a, b] = colors;
  const items = useMemo(() => {
    const ca = new THREE.Color(a);
    const cb = new THREE.Color(b);
    return state.leaves.map(
      (l): Item => ({ m: l.matrix, c: ca.clone().lerp(cb, l.tint) }),
    );
  }, [state, a, b]);
  const bark = useMemo(
    () =>
      new THREE.Color("#7fae4a").lerp(
        new THREE.Color("#6d4a30"),
        ss(1.2, 5, state.height),
      ),
    [state.height],
  );
  return (
    <group position={[0, base, 0]}>
      <mesh geometry={state.wood} castShadow receiveShadow>
        <meshStandardMaterial color={bark} roughness={0.85} />
      </mesh>
      <Instances
        items={items}
        geometry={geometry}
        material={material}
        max={PLANT.leaves.length}
      />
    </group>
  );
};

type HandKey = {
  pos: [number, number, number];
  rot: [number, number, number];
  /** Giro em torno do próprio antebraço (π = palma para baixo). */
  roll?: number;
  pose: HandPose;
};

/**
 * Coreografia da mão: posição do ponto de contato (pinça ou palma), rotação e
 * pose para um tempo `t` em segundos desde o início da ação.
 */
const choreograph = (
  action: PlantingAction,
  t: number,
  plantTop: number,
): HandKey | null => {
  const out: [number, number, number] = [3.2, 4.6, 0.6];
  const go = (
    a: [number, number, number],
    b: [number, number, number],
    k: number,
  ): [number, number, number] => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
  if (action === "semear") {
    const enter = ss(0, 1.1, t);
    const open = ss(1.45, 1.75, t);
    const leave = ss(2.3, 3.5, t);
    let pos = go(out, [0, 0.62, 0], enter);
    pos = go(pos, out, leave);
    return {
      pos,
      rot: [0.12, 2.6 - 0.1 * leave, 0.3 + 0.15 * leave],
      pose: mixPose(handPoses.pinca, handPoses.solta, open),
    };
  }
  if (action === "cobrir") {
    const enter = ss(0, 0.9, t);
    const leave = ss(2.7, 3.8, t);
    // três passadas de palma, cada uma mais leve
    const w = clamp01((t - 0.8) / 1.9);
    const sweep = Math.sin(w * Math.PI * 3) * (1 - w * 0.6);
    const press = Math.abs(Math.sin(w * Math.PI * 3)) * 0.07;
    let pos = go(
      out,
      [0.3 + sweep * 0.4, 0.42 - press, 0.2 + sweep * 0.1],
      enter,
    );
    pos = go(pos, out, leave);
    return {
      pos,
      rot: [0.12, 0.3 + sweep * 0.14, -1.18 + leave * 0.3],
      roll: Math.PI - 0.35,
      pose: mixPose(
        handPoses.aberta,
        handPoses.concha,
        0.25 + 0.3 * press * 10,
      ),
    };
  }
  if (action === "regar") {
    const enter = ss(0, 0.9, t);
    const tip = ss(0.8, 1.5, t);
    const leave = ss(3.0, 4.1, t);
    // entra e sai pela lateral, sem invadir o alto da tela (área do texto)
    const side: [number, number, number] = [5.6, plantTop + 1.2, 0.6];
    let pos = go(side, [0.55, plantTop + 0.98, 0.1], enter);
    pos = go(pos, side, leave);
    return {
      pos,
      rot: [0.1, 0.25, -1.25 + 0.35 * tip],
      pose: mixPose(handPoses.concha, handPoses.solta, tip * 0.25),
    };
  }
  if (action === "cuidar") {
    const enter = ss(0, 1.1, t);
    const leave = ss(3.0, 4.2, t);
    const stroke = Math.sin(clamp01((t - 1.1) / 1.9) * Math.PI) * 0.16;
    let pos = go(
      [4.2, plantTop * 0.5 + 0.8, 1],
      [1.12, plantTop * 0.5 + stroke, 0.4],
      enter,
    );
    pos = go(pos, [5.2, plantTop * 0.5 + 0.6, 1], leave);
    return {
      pos,
      rot: [0.1, 0.55, -0.95 + stroke * 0.5],
      pose: mixPose(handPoses.concha, handPoses.aberta, 0.35 + stroke * 2),
    };
  }
  return null;
};

const Hand: React.FC<{
  readonly rig: HandRig;
  readonly hand: HandKey;
  readonly pivot: "pinca" | "palma";
  readonly skin: string;
  readonly sleeve: string;
}> = ({ rig, hand, pivot, skin, sleeve }) => {
  const skinMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: skin,
        roughness: 0.62,
        sheen: 0.5,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#e8a582"),
      }),
    [skin],
  );
  const center = useMemo(() => {
    if (pivot === "palma") return new THREE.Vector3(0.012, -0.03, 0.015);
    applyPose(rig, handPoses.pinca);
    rig.root.updateMatrixWorld(true);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    rig.joints["thumb-tip"].bone.getWorldPosition(a);
    rig.joints["index-finger-tip"].bone.getWorldPosition(b);
    // o rig pode já estar na cena: volta para o espaço da própria raiz
    return rig.root.worldToLocal(a.add(b).multiplyScalar(0.5));
  }, [rig, pivot]);
  useLayoutEffect(() => {
    rig.mesh.material = skinMat;
    applyPose(rig, hand.pose);
  }, [rig, hand, skinMat]);
  return (
    <group position={hand.pos} rotation={hand.rot}>
      <group scale={HAND_SCALE} rotation={[0, hand.roll ?? 0, 0]}>
        <group position={[-center.x, -center.y, -center.z]}>
          <primitive object={rig.root} />
          {/* pulso (o modelo termina aqui) e manga comprida com punho */}
          <group position={[0.038, 0, 0.0105]} scale={[0.76, 1, 1]}>
            <mesh position={[0, 0.095, 0]} material={skinMat}>
              <cylinderGeometry args={[0.0255, 0.0245, 0.08, 32]} />
            </mesh>
            <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
              <latheGeometry args={[CUFF, 48]} />
              <meshStandardMaterial
                color={sleeve}
                roughness={0.95}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.0365, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.0035, 0.0035, 0.002, 20]} />
              <meshStandardMaterial color="#c9b48a" roughness={0.4} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

/** Gotas caindo da mão até a terra. */
const Water: React.FC<{
  readonly t: number;
  readonly from: [number, number, number];
}> = ({ t, from }) => {
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#dff3ff",
        roughness: 0.05,
        transparent: true,
        opacity: 0.6,
        emissive: new THREE.Color("#7fb8d8"),
        emissiveIntensity: 0.35,
      }),
    [],
  );
  const items = useMemo(() => {
    const out: Item[] = [];
    for (let i = 0; i < 200; i++) {
      const age = t - (1.15 + (i / 200) * 1.75);
      if (age < 0) continue;
      const y = from[1] - 0.1 - 0.5 * age - 5 * age * age;
      if (y < 0.03) continue;
      const s = 0.011 + 0.014 * random(`ws${i}`);
      out.push({
        m: place(
          from[0] + (random(`wx${i}`) - 0.5) * (0.3 + age * 0.5),
          y,
          from[2] + (random(`wz${i}`) - 0.5) * (0.3 + age * 0.4),
          [0, 0, 0],
          [s, s * (1.2 + age * 2.4), s],
        ),
        c: new THREE.Color("#ffffff"),
      });
    }
    return out;
  }, [t, from]);
  return (
    <Instances
      items={items}
      geometry={geometry}
      material={material}
      max={200}
    />
  );
};

const CameraRig: React.FC<{
  readonly view: number;
  readonly groundAt: number;
  readonly time: number;
}> = ({ view, groundAt, time }) => {
  const { width, height } = useVideoConfig();
  const camera = useMemo(() => {
    const fov = 26;
    const c = new THREE.PerspectiveCamera(fov, width / height, 0.1, 200);
    const dist = view / 2 / Math.tan((fov * Math.PI) / 360);
    const ang = Math.sin(time * 0.25) * 0.05;
    const mid = view * (groundAt - 0.5);
    c.position.set(
      Math.sin(ang) * dist,
      mid + dist * 0.15,
      Math.cos(ang) * dist,
    );
    c.lookAt(0, mid, 0);
    return c;
  }, [view, groundAt, time, width, height]);
  const set = useThree((s) => s.set);
  useLayoutEffect(() => {
    camera.updateMatrixWorld();
    // `manual`: o R3F não recalcula a proporção desta câmera
    set({ camera: Object.assign(camera, { manual: true }) });
  }, [camera, set]);
  return null;
};

export const PlantingScene: React.FC<PlantingSceneProps> = ({
  action = "nenhuma",
  growth = [0, 0],
  growthDelay = 0,
  growthDuration = 3,
  easing = "camera",
  delay = 0,
  speed = 1,
  view = [4.6, 4.6],
  groundAt = 0.76,
  skin = "#8d5a3b",
  sleeve = "#f1ece0",
  leafColors = ["#3f7d33", "#9cc653"],
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const m = useMotion();
  const [rig, setRig] = useState<HandRig | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Carregando a mão 3D"));
  useEffect(() => {
    loadHand(staticFile("modelos/mao-direita.glb"))
      .then(setRig)
      .catch(cancelRender);
  }, [cancelRender]);
  useEffect(() => {
    // só libera o quadro depois que o canvas foi montado com a mão
    if (rig) continueRender(handle);
  }, [rig, handle, continueRender]);

  const time = frame / fps;
  const gp = progressAt(frame, m.fps, growthDelay, growthDuration, easing);
  const g = growth[0] + (growth[1] - growth[0]) * gp;
  const v = view[0] + (view[1] - view[0]) * gp;
  const [g0, g1] = Array.isArray(groundAt) ? groundAt : [groundAt, groundAt];
  const ground = g0 + (g1 - g0) * gp;
  const t = (time - delay) * speed;
  const top = plantHeight(g);
  const hand = choreograph(action, t, top);

  // terra: cova → montinho
  const soil =
    action === "semear"
      ? -1
      : action === "cobrir"
        ? -1 + 2 * ss(0.8, 2.5, t)
        : 1;
  const wet =
    action === "regar" ? ss(1.4, 2.6, t) : g > 0.2 && g < 0.6 ? 0.4 : 0;
  const grass = ss(0.42, 0.95, g);

  // semente: presa na pinça até abrir, depois cai na cova
  const fall = Math.max(0, t - 1.55);
  const seedY =
    action === "semear" && hand
      ? fall > 0
        ? Math.max(-0.25, 0.6 - 6 * fall * fall)
        : hand.pos[1] - 0.02
      : null;

  if (!rig) return null;

  const sun = Math.max(6, v * 0.9);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows="soft"
      gl={{ alpha: true, antialias: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <CameraRig view={v} groundAt={ground} time={time} />
      <hemisphereLight args={["#fff8e6", "#7d6a4c", 1.5]} />
      <directionalLight
        position={[-sun * 0.8, sun * 1.6, sun * 0.9]}
        intensity={2.9}
        color="#fff0d2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-sun}
        shadow-camera-right={sun}
        shadow-camera-top={sun}
        shadow-camera-bottom={-sun}
        shadow-camera-far={sun * 5}
        shadow-bias={-0.0008}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      <directionalLight position={[6, 5, -8]} intensity={1.3} color="#ffe2b0" />
      <Ground soil={soil} wet={wet} grass={grass} />
      <Clods soil={soil} wet={wet} />
      {grass > 0.02 ? <Grass amount={grass} time={time} /> : null}
      {g > 0 ? (
        <Plant growth={g} time={time} base={0.1} colors={leafColors} />
      ) : null}
      {seedY !== null && hand ? (
        <mesh
          position={[
            fall > 0 ? 0 : hand.pos[0],
            seedY,
            fall > 0 ? 0 : hand.pos[2],
          ]}
          rotation={[0.4 + fall * 6, 0, 0.5]}
          scale={[0.075, 0.11, 0.068]}
          castShadow
        >
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#d9a441" roughness={0.45} />
        </mesh>
      ) : null}
      {hand ? (
        <Hand
          rig={rig}
          hand={hand}
          pivot={action === "semear" ? "pinca" : "palma"}
          skin={skin}
          sleeve={sleeve}
        />
      ) : null}
      {action === "regar" ? (
        <Water t={t} from={[0.1, top + 0.85, 0.1]} />
      ) : null}
    </ThreeCanvas>
  );
};
