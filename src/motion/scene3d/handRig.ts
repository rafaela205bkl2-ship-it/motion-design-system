/**
 * Mão articulada (public/modelos/mao-direita.glb, MIT) com poses por nome.
 *
 * No repouso do modelo: dedos para −Y, polegar para −Z, palma para −X.
 * As juntas vêm soltas no arquivo; aqui são encadeadas para que cada dedo
 * dobre como numa mão de verdade.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const FINGERS = ["index", "middle", "ring", "pinky"] as const;
const PARTS = [
  "metacarpal",
  "phalanx-proximal",
  "phalanx-intermediate",
  "phalanx-distal",
  "tip",
] as const;

/** Dobra (rad) de cada dedo [base, meio, ponta] e do polegar. */
export type HandPose = {
  index: [number, number, number];
  middle: [number, number, number];
  ring: [number, number, number];
  pinky: [number, number, number];
  /** [fechar sobre a palma, dobrar, ponta] */
  thumb: [number, number, number];
  /** Polegar em direção aos dedos (rad), para a pinça. */
  oppose: number;
  /** Abertura lateral dos dedos (rad). */
  spread: number;
};

export const handPoses = {
  /** Pinça: segura a semente entre polegar e indicador. */
  pinca: {
    index: [0.95, 0.68, 0.47],
    middle: [0.8, 0.72, 0.4],
    ring: [0.72, 0.7, 0.4],
    pinky: [0.68, 0.68, 0.4],
    thumb: [0.15, 0.41, 0.12],
    oppose: 0.69,
    spread: 0,
  },
  /** Solta a semente. */
  solta: {
    index: [0.62, 0.45, 0.3],
    middle: [0.62, 0.52, 0.3],
    ring: [0.6, 0.55, 0.3],
    pinky: [0.6, 0.55, 0.3],
    thumb: [0.05, 0.12, 0.05],
    oppose: 0.4,
    spread: 0.05,
  },
  /** Aberta e relaxada: alisa a terra. */
  aberta: {
    index: [0.12, 0.16, 0.08],
    middle: [0.14, 0.18, 0.1],
    ring: [0.18, 0.2, 0.1],
    pinky: [0.22, 0.24, 0.12],
    thumb: [0.05, 0.05, 0],
    oppose: 0,
    spread: 0.05,
  },
  /** Em concha: leva água ou ampara a planta. */
  concha: {
    index: [0.5, 0.42, 0.25],
    middle: [0.54, 0.44, 0.25],
    ring: [0.58, 0.46, 0.28],
    pinky: [0.64, 0.5, 0.3],
    thumb: [0.3, 0.1, 0.1],
    oppose: 0,
    spread: -0.02,
  },
} satisfies Record<string, HandPose>;
export type HandPoseName = keyof typeof handPoses;

export const mixPose = (a: HandPose, b: HandPose, t: number): HandPose => {
  const l = (x: number, y: number) => x + (y - x) * t;
  const v = (
    x: [number, number, number],
    y: [number, number, number],
  ): [number, number, number] => [l(x[0], y[0]), l(x[1], y[1]), l(x[2], y[2])];
  return {
    index: v(a.index, b.index),
    middle: v(a.middle, b.middle),
    ring: v(a.ring, b.ring),
    pinky: v(a.pinky, b.pinky),
    thumb: v(a.thumb, b.thumb),
    oppose: l(a.oppose, b.oppose),
    spread: l(a.spread, b.spread),
  };
};

type Rest = {
  bone: THREE.Object3D;
  local: THREE.Quaternion;
  parentInv: THREE.Quaternion;
};
export type HandRig = {
  root: THREE.Group;
  mesh: THREE.SkinnedMesh;
  joints: Record<string, Rest>;
};

export const loadHand = async (url: string): Promise<HandRig> => {
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = gltf.scene as THREE.Group;
  root.updateMatrixWorld(true);
  let found: THREE.SkinnedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) found = o as THREE.SkinnedMesh;
  });
  if (!found) throw new Error(`Mão sem malha articulada: ${url}`);
  const mesh = found as THREE.SkinnedMesh;
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const get = (n: string) => {
    const o = root.getObjectByName(n);
    if (!o) throw new Error(`Junta ausente no modelo da mão: ${n}`);
    return o;
  };
  const wrist = get("wrist");
  const chain = (names: string[]) => {
    let parent = wrist;
    for (const n of names) {
      const b = get(n);
      parent.attach(b);
      parent = b;
    }
  };
  FINGERS.forEach((f) =>
    chain(
      PARTS.map((p) => (p === "tip" ? `${f}-finger-tip` : `${f}-finger-${p}`)),
    ),
  );
  chain([
    "thumb-metacarpal",
    "thumb-phalanx-proximal",
    "thumb-phalanx-distal",
    "thumb-tip",
  ]);
  root.updateMatrixWorld(true);
  const joints: HandRig["joints"] = {};
  mesh.skeleton.bones.forEach((bone) => {
    const pq = new THREE.Quaternion();
    bone.parent?.getWorldQuaternion(pq);
    joints[bone.name] = {
      bone,
      local: bone.quaternion.clone(),
      parentInv: pq.invert(),
    };
  });
  return { root, mesh, joints };
};

const X = new THREE.Vector3(1, 0, 0);
const CURL = new THREE.Vector3(0, 0, -1);
const THUMB_CURL = new THREE.Vector3(-0.75, 0.1, -0.65).normalize();

const turn = (
  rig: HandRig,
  name: string,
  ...rots: [THREE.Vector3, number][]
) => {
  const j = rig.joints[name];
  const q = new THREE.Quaternion();
  for (const [axis, angle] of rots) {
    q.multiply(
      new THREE.Quaternion().setFromAxisAngle(
        axis.clone().applyQuaternion(j.parentInv),
        angle,
      ),
    );
  }
  j.bone.quaternion.copy(q.multiply(j.local));
};

export const applyPose = (rig: HandRig, pose: HandPose) => {
  FINGERS.forEach((f, i) => {
    const c = pose[f];
    turn(
      rig,
      `${f}-finger-phalanx-proximal`,
      [X, (i - 1.2) * -pose.spread],
      [CURL, c[0]],
    );
    turn(rig, `${f}-finger-phalanx-intermediate`, [CURL, c[1]]);
    turn(rig, `${f}-finger-phalanx-distal`, [CURL, c[2]]);
  });
  turn(rig, "thumb-metacarpal", [X, -pose.oppose], [CURL, pose.thumb[0]]);
  turn(rig, "thumb-phalanx-proximal", [THUMB_CURL, pose.thumb[1]]);
  turn(rig, "thumb-phalanx-distal", [THUMB_CURL, pose.thumb[2]]);
};
