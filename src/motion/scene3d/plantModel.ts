/**
 * Modelo procedural da planta: do broto à árvore, com um único parâmetro
 * `growth` (0 → 1). O crescimento é apical, como na natureza: o caule sobe,
 * os galhos nascem quando o caule passa pela altura deles e as folhas nascem
 * quando o galho as alcança. Determinístico (usa `random` do Remotion).
 */
import { random } from "remotion";
import * as THREE from "three";

const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
const rnd = (seed: string, a = 0, b = 1) => a + (b - a) * random(seed);

/** Altura da árvore adulta (a mão tem ~1,9 unidade). */
export const TREE_HEIGHT = 8.4;

/** Altura do caule em função do crescimento. */
export const plantHeight = (growth: number) =>
  growth <= 0 ? 0 : TREE_HEIGHT * Math.pow(Math.min(1, growth), 1.75);

type Branch = {
  base: number; // altura no caule onde nasce
  dir: THREE.Vector3;
  length: number;
  parent: number; // -1 = caule
  at: number; // fração do galho pai
  bend: number;
};
type Leaf = {
  branch: number; // -1 = caule
  at: number; // fração (galho) ou altura absoluta (caule)
  quat: THREE.Quaternion;
  size: number;
  tint: number;
  temporary: boolean; // folhas do caule jovem, que caem depois
};

export type PlantModel = { branches: Branch[]; leaves: Leaf[] };

const leafQuat = (azim: number, tilt: number, roll: number) =>
  new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 1, 0), azim)
    .multiply(
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        -tilt,
      ),
    )
    .multiply(
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll),
    );

export const buildPlant = (seed = "avante"): PlantModel => {
  const branches: Branch[] = [];
  const leaves: Leaf[] = [];
  const N = 20;
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1);
    const base = 3.1 + f * 4.9;
    const az = i * 2.399 + rnd(`${seed}a${i}`, -0.3, 0.3);
    const up = 0.35 + f * 0.9;
    const dir = new THREE.Vector3(Math.cos(az), up, Math.sin(az)).normalize();
    branches.push({
      base,
      dir,
      // copa arredondada: mais larga no meio
      length:
        (1.35 + 2.1 * Math.sin(Math.PI * (0.22 + 0.62 * f))) *
        rnd(`${seed}l${i}`, 0.85, 1.1),
      parent: -1,
      at: 0,
      bend: rnd(`${seed}b${i}`, 0.15, 0.45),
    });
  }
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 4; k++) {
      const s = `${seed}${i}-${k}`;
      const d = branches[i].dir
        .clone()
        .applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          (k % 2 ? 1 : -1) * rnd(`${s}y`, 0.5, 1.1),
        );
      d.y += rnd(`${s}u`, -0.1, 0.5);
      branches.push({
        base: branches[i].base,
        dir: d.normalize(),
        length: branches[i].length * rnd(`${s}l`, 0.4, 0.6),
        parent: i,
        at: 0.35 + k * 0.17,
        bend: rnd(`${s}b`, 0.1, 0.4),
      });
    }
  }
  // folhas do caule jovem: pares opostos girando a cada nó
  for (let i = 0; i < 11; i++) {
    for (let side = 0; side < 2; side++) {
      leaves.push({
        branch: -1,
        at: 0.32 + i * 0.34,
        quat: leafQuat(
          i * 1.35 + side * Math.PI + 0.5,
          rnd(`${seed}t${i}${side}`, 0.25, 0.55),
          rnd(`${seed}r${i}${side}`, -0.2, 0.2),
        ),
        size: 0.62 + Math.min(i, 4) * 0.09,
        tint: random(`${seed}c${i}${side}`),
        temporary: true,
      });
    }
  }
  // copa
  branches.forEach((b, bi) => {
    const n = b.parent < 0 ? 22 : 24;
    for (let j = 0; j < n; j++) {
      const s = `${seed}f${bi}-${j}`;
      leaves.push({
        branch: bi,
        at: 0.22 + 0.78 * ((j + 0.5) / n),
        quat: leafQuat(
          rnd(`${s}a`, 0, Math.PI * 2),
          rnd(`${s}t`, -0.5, 0.9),
          rnd(`${s}r`, -0.6, 0.6),
        ),
        size: rnd(`${s}s`, 0.6, 0.95),
        tint: random(`${s}c`),
        temporary: false,
      });
    }
  });
  return { branches, leaves };
};

const trunkPoint = (y: number) =>
  new THREE.Vector3(
    Math.sin(y * 0.75) * 0.09 * Math.min(1, y),
    y,
    Math.cos(y * 0.6) * 0.07 * Math.min(1, y),
  );

/** Tubo afilado ao longo de pontos (escrito em arrays compartilhados). */
const pushTube = (
  pts: THREE.Vector3[],
  r0: number,
  r1: number,
  pos: number[],
  nor: number[],
  idx: number[],
  sides: number,
) => {
  const start = pos.length / 3;
  const ref = new THREE.Vector3(0.31, 0.2, 0.93).normalize();
  pts.forEach((p, i) => {
    const t = pts[Math.min(i + 1, pts.length - 1)]
      .clone()
      .sub(pts[Math.max(i - 1, 0)])
      .normalize();
    const u = new THREE.Vector3().crossVectors(t, ref).normalize();
    const v = new THREE.Vector3().crossVectors(t, u);
    const f = i / (pts.length - 1);
    const r = r0 + (r1 - r0) * f;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const n = u
        .clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(v, Math.sin(a));
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      nor.push(n.x, n.y, n.z);
      if (i < pts.length - 1) {
        const a0 = start + i * sides + s;
        const a1 = start + i * sides + ((s + 1) % sides);
        idx.push(a0, a0 + sides, a1, a1, a0 + sides, a1 + sides);
      }
    }
  });
};

export type PlantState = {
  wood: THREE.BufferGeometry;
  leaves: { matrix: THREE.Matrix4; tint: number }[];
  height: number;
};

/** Geometria da planta para um crescimento e um instante (vento). */
export const plantAt = (
  model: PlantModel,
  growth: number,
  time: number,
): PlantState => {
  const h = plantHeight(growth);
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const out: PlantState["leaves"] = [];
  const wind = (p: THREE.Vector3) => {
    const k = Math.min(1, p.y / TREE_HEIGHT);
    p.x += Math.sin(time * 1.3 + p.y * 0.35) * 0.1 * k + 0.03 * p.y * 0.1;
    p.z += Math.cos(time * 1.05 + p.y * 0.3) * 0.06 * k;
    return p;
  };
  const wood = new THREE.BufferGeometry();
  if (h > 0.01) {
    const pts = Array.from({ length: 22 }, (_, i) =>
      wind(trunkPoint((h * i) / 21)),
    );
    const r = 0.02 + 0.014 * h + 0.0032 * h * h;
    pushTube(pts, r, 0.01 + 0.002 * h, pos, nor, idx, 12);

    const grown: { pts: THREE.Vector3[]; len: number }[] = [];
    model.branches.forEach((b, bi) => {
      const parent = b.parent >= 0 ? grown[b.parent] : null;
      // 1 unidade de caule acima do nó já é galho em desenvolvimento
      const age = parent
        ? smooth((parent.len / model.branches[b.parent].length - b.at) / 0.45)
        : smooth((h - b.base) / Math.max(0.45, (TREE_HEIGHT - b.base) * 0.85));
      const len = b.length * age;
      if (len < 0.02) {
        grown[bi] = { pts: [], len: 0 };
        return;
      }
      let origin: THREE.Vector3;
      if (parent) {
        const f = (b.at * model.branches[b.parent].length) / parent.len;
        const q = Math.min(1, f) * (parent.pts.length - 1);
        const i0 = Math.min(Math.floor(q), parent.pts.length - 2);
        origin = parent.pts[i0].clone().lerp(parent.pts[i0 + 1], q - i0);
      } else {
        origin = wind(trunkPoint(b.base));
      }
      const bp = Array.from({ length: 7 }, (_, i) => {
        const d = (len * i) / 6;
        const p = origin.clone().addScaledVector(b.dir, d);
        p.y += b.bend * 0.16 * d * d - 0.02 * d * d * d;
        p.y += Math.sin(time * 1.7 + bi + d) * 0.022 * d;
        return p;
      });
      const br = (b.parent < 0 ? 0.03 : 0.014) * (0.7 + len);
      pushTube(bp, br, 0.008, pos, nor, idx, 7);
      grown[bi] = { pts: bp, len };
    });

    const one = new THREE.Vector3();
    const sway = new THREE.Quaternion();
    const axis = new THREE.Vector3(0.7, 0, 0.7).normalize();
    // gema: folhinhas novas sempre na ponta do caule
    const bud = smooth(h / 0.25) * (1 - smooth((h - 5) / 2));
    if (bud > 0.01)
      for (let i = 0; i < 4; i++)
        out.push({
          matrix: new THREE.Matrix4().compose(
            pts[pts.length - 1],
            leafQuat(i * 1.57 + h * 0.8, 1.15 - i * 0.09, 0),
            one.clone().setScalar(bud * (0.2 + Math.min(h, 2.5) * 0.12)),
          ),
          tint: 0.95,
        });
    model.leaves.forEach((l, li) => {
      let p: THREE.Vector3;
      let size: number;
      if (l.branch < 0) {
        if (li < 2) {
          // cotilédones: as duas primeiras folhas acompanham a ponta do broto
          const y = Math.min(h, l.at);
          p = wind(trunkPoint(y));
          size = l.size * smooth(h / 0.42) * 0.8;
        } else {
          if (h < l.at) return;
          p = wind(trunkPoint(l.at));
          size = l.size * smooth((h - l.at) / 0.55);
        }
        size *= 1 + 0.35 * smooth((h - 1.2) / 2);
        size *= 1 - smooth((h - 3.8 - l.at * 0.35) / 1.4);
      } else {
        const g = grown[l.branch];
        const f = (l.at * model.branches[l.branch].length) / (g.len || 1e-6);
        if (!g.len || f > 1) return;
        const q = f * (g.pts.length - 1);
        const i0 = Math.min(Math.floor(q), g.pts.length - 2);
        p = g.pts[i0].clone().lerp(g.pts[i0 + 1], q - i0);
        size = l.size * smooth((1 - f) / 0.18 + 0.25);
      }
      if (size < 0.01) return;
      sway.setFromAxisAngle(axis, Math.sin(time * 2.1 + li * 1.7) * 0.09);
      out.push({
        matrix: new THREE.Matrix4().compose(
          p,
          sway.clone().multiply(l.quat),
          one.clone().setScalar(size),
        ),
        tint: l.tint,
      });
    });
  }
  wood.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  wood.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  wood.setIndex(idx);
  return { wood, leaves: out, height: h };
};

/** Folha: elipse pontuda, dobrada na nervura e arqueada. Cresce em +Z. */
export const buildLeafGeometry = () => {
  const L = 9;
  const W = 4;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= L; i++) {
    const t = i / L;
    const w = 0.27 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85);
    for (let j = -W; j <= W; j++) {
      const s = j / W;
      pos.push(
        s * w,
        Math.abs(s) * w * 0.38 - 0.28 * t * t + 0.12 * t,
        t * 0.98,
      );
    }
  }
  const row = W * 2 + 1;
  for (let i = 0; i < L; i++)
    for (let j = 0; j < W * 2; j++) {
      const a = i * row + j;
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
