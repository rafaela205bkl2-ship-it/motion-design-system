/**
 * Peça de roupa em 3D (camisa) modelada a partir de uma foto frontal.
 *
 * O tronco e as mangas são tubos com volume, cujas bordas seguem o contorno
 * medido na foto. As texturas são projetadas pela própria câmera: de frente
 * (0°) o resultado é idêntico à foto; ao girar, a luz pintada na foto dá lugar
 * a uma versão neutra iluminada em tempo real (contraluz + luz principal).
 *
 * Padrão observado em giro 360 de camisa (mockup): velocidade menor de frente
 * e de costas, mais rápida nas laterais — veja `turntableAngle`.
 */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useDelayRender, useVideoConfig } from "remotion";

type Point = readonly number[];

export type GarmentShape = {
  /** Tamanho da arte de origem, em px (todas as medidas abaixo usam essa base). */
  readonly artwork: { readonly width: number; readonly height: number };
  /** Eixo de giro [x, y] na arte. */
  readonly pivot: Point;
  /** Recorte das texturas na arte: [x0, y0, x1, y1]. */
  readonly crop: readonly number[];
  readonly torso: {
    /** Borda esquerda de cima a baixo: [x, y]. */
    readonly left: readonly Point[];
    readonly right: readonly Point[];
    /** Volume por altura: [y, frente, costas]. */
    readonly depth: readonly Point[];
    /** Quanto o centro desce em relação às laterais: [topo, barra]. */
    readonly sag: Point;
    /**
     * Laterais do tronco cobertas pela manga: [até y, meia largura]. Repete o
     * tecido vizinho ali, para vivos da costura não aparecerem em dobro.
     */
    readonly covered?: Point;
  };
  readonly sleeves: readonly {
    /** Borda de fora, do ombro ao punho. */
    readonly outer: readonly Point[];
    /** Borda de dentro, da axila ao punho. */
    readonly inner: readonly Point[];
    /** Volume ao longo da manga: [posição 0–1, profundidade]. */
    readonly depth: readonly Point[];
  }[];
};

export type GarmentTextures = {
  /** Frente como na foto; transparente na abertura da gola. */
  readonly front: string;
  /** Frente sem luz pintada. */
  readonly frontNeutral: string;
  readonly back: string;
  readonly backNeutral: string;
  /** O que se vê por dentro da gola. */
  readonly inside: string;
};

export type Garment3DProps = {
  readonly shape: GarmentShape;
  readonly textures: GarmentTextures;
  /** Giro em graus (0 = frente, 180 = costas). */
  readonly angle: number;
  /** Inclinação em graus. */
  readonly tilt?: number;
  readonly scale?: number;
  /** Deslocamento em px de design. */
  readonly offset?: readonly [number, number];
  /** Luz sobre o tecido: 0 = só contraluz (silhueta), 1 = normal. */
  readonly exposure?: number;
  /** Intensidade do contraluz. */
  readonly rim?: number;
  readonly rimColor?: string;
  /** Densidade do canvas (suavização das bordas). */
  readonly quality?: number;
};

/** Distância da câmera em px da arte: teleobjetiva, pouca distorção. */
const CAMERA = 3400;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpola uma tabela [chave, ...valores] suavemente (Catmull-Rom monotônico simples). */
const table = (rows: readonly Point[], key: number, col: number) => {
  if (key <= rows[0][0]) return rows[0][col];
  for (let i = 1; i < rows.length; i++) {
    if (key <= rows[i][0]) {
      const t = (key - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]);
      return lerp(rows[i - 1][col], rows[i][col], t * t * (3 - 2 * t));
    }
  }
  return rows[rows.length - 1][col];
};

/** x da borda em uma altura y. */
const edgeX = (pts: readonly Point[], y: number) => {
  if (y <= pts[0][1]) return pts[0][0];
  for (let i = 1; i < pts.length; i++) {
    if (y <= pts[i][1]) {
      const t = (y - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1] || 1);
      return lerp(pts[i - 1][0], pts[i][0], t);
    }
  }
  return pts[pts.length - 1][0];
};

/** Ponto a uma fração do comprimento de uma linha. */
const along = (pts: readonly Point[], t: number): [number, number] => {
  const lens = pts
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let rest = t * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (rest <= lens[i] || i === lens.length - 1) {
      const k = Math.min(1, rest / lens[i]);
      return [
        lerp(pts[i][0], pts[i + 1][0], k),
        lerp(pts[i][1], pts[i + 1][1], k),
      ];
    }
    rest -= lens[i];
  }
  return [pts[0][0], pts[0][1]];
};

type Surface = (t: number, theta: number) => [number, number, number];

const buildGeometry = (
  shape: GarmentShape,
  surface: Surface,
  /** Posição usada pela textura "desenrolada" (menos esticada de lado). */
  unrolled: Surface,
  rows: number,
  cols: number,
  /** Posição usada pela textura vista de frente (padrão: a própria superfície). */
  flat: Surface = surface,
) => {
  const [px, py] = shape.pivot;
  const [x0, y0, x1, y1] = shape.crop;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const uvArc: number[] = [];
  const uvIn: number[] = [];
  const side: number[] = [];
  const index: number[] = [];
  const project = (p: [number, number, number], sign: number) => {
    const k = CAMERA / (CAMERA - sign * Math.abs(p[2]));
    return [
      (px + (p[0] - px) * k - x0) / (x1 - x0),
      1 - (py + (p[1] - py) * k - y0) / (y1 - y0),
    ];
  };
  const world = (p: [number, number, number]) =>
    new THREE.Vector3(p[0] - px, py - p[1], p[2]);

  // frente (θ de 0 a π) e costas (π a 2π) têm vértices próprios na costura
  for (let half = 0; half < 2; half++) {
    const base = pos.length / 3;
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      for (let c = 0; c <= cols; c++) {
        const theta = Math.PI * (half + c / cols);
        const p = surface(t, theta);
        const e = 0.004;
        const w = world(p);
        const dT = world(surface(Math.min(1, t + e), theta)).sub(
          world(surface(Math.max(0, t - e), theta)),
        );
        const dTheta = world(surface(t, theta + 0.02)).sub(
          world(surface(t, theta - 0.02)),
        );
        const n = dT.cross(dTheta).normalize();
        // orientação para fora do tubo
        const inward = world(surface(t, theta + Math.PI)).sub(w);
        if (n.dot(inward) > 0) n.negate();
        pos.push(w.x, w.y, w.z);
        nor.push(n.x, n.y, n.z);
        uv.push(...project(flat(t, theta), 1));
        uvArc.push(...project(unrolled(t, theta), 1));
        uvIn.push(...project(p, -1));
        side.push(half);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = base + r * (cols + 1) + c;
        const b = a + cols + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  const attr = (name: string, data: number[], size: number) =>
    g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
  attr("position", pos, 3);
  attr("normal", nor, 3);
  attr("uv", uv, 2);
  attr("uvArc", uvArc, 2);
  attr("uvIn", uvIn, 2);
  attr("side", side, 1);
  g.setIndex(index);
  return g;
};

const buildShape = (shape: GarmentShape) => {
  const { torso, sleeves } = shape;
  const top = torso.left[0][1];
  const bottom = torso.left[torso.left.length - 1][1];
  const torsoSurface: Surface = (t, theta) => {
    const y = lerp(top, bottom, t);
    const l = edgeX(torso.left, y);
    const r = edgeX(torso.right, y);
    const front = Math.sin(theta) >= 0;
    const s = Math.sin(theta);
    const d = table(torso.depth, y, front ? 1 : 2);
    const sagTop = torso.sag[0] * Math.max(0, 1 - (y - top) / 26);
    const sagBottom = torso.sag[1] * Math.max(0, 1 - (bottom - y) / 110) ** 2;
    return [
      (l + r) / 2 - ((r - l) / 2) * Math.cos(theta),
      y + (sagTop + sagBottom) * s * s,
      Math.sign(s) * Math.abs(s) ** 0.92 * d,
    ];
  };
  const torsoTexture: Surface = (t, theta) => {
    const p = torsoSurface(t, theta);
    if (!torso.covered || p[1] > torso.covered[0]) return p;
    const half = torso.covered[1];
    const c = shape.pivot[0];
    return [Math.min(c + half, Math.max(c - half, p[0])), p[1], p[2]];
  };
  const geos = [
    buildGeometry(shape, torsoSurface, torsoTexture, 120, 72, torsoTexture),
  ];
  for (const sleeve of sleeves) {
    const at = (t: number, theta: number, s: number) => {
      const o = along(sleeve.outer, t);
      const i = along(sleeve.inner, t);
      const hem = 5 * Math.sin(Math.PI * s) * t ** 8;
      return [
        lerp(o[0], i[0], s),
        lerp(o[1], i[1], s) + hem,
        Math.sin(theta) * table(sleeve.depth, t, 1),
      ] as [number, number, number];
    };
    const fold = (theta: number) => {
      const a = theta % (Math.PI * 2);
      return a <= Math.PI ? a / Math.PI : 2 - a / Math.PI;
    };
    geos.push(
      buildGeometry(
        shape,
        (t, th) => at(t, th, (1 - Math.cos(th)) / 2),
        (t, th) => at(t, th, fold(th)),
        60,
        40,
      ),
    );
  }
  return geos;
};

const vertexShader = /* glsl */ `
  attribute vec2 uvArc; attribute vec2 uvIn; attribute float side;
  varying vec2 vUv; varying vec2 vArc; varying vec2 vIn; varying float vSide;
  varying vec3 vN; varying vec3 vView; varying vec3 vObj;
  void main() {
    vUv = uv; vArc = uvArc; vIn = uvIn; vSide = side; vObj = position;
    vN = normalize(mat3(modelViewMatrix) * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D tFront, tFrontN, tBack, tBackN, tInside;
  uniform float turn, exposure, rim; uniform vec3 rimColor;
  varying vec2 vUv; varying vec2 vArc; varying vec2 vIn; varying float vSide;
  varying vec3 vN; varying vec3 vView; varying vec3 vObj;
  void main() {
    float facing = dot(normalize(vN), vView);
    bool isFront = vSide < 0.5;
    vec2 uv = mix(vUv, vArc, smoothstep(0.1, 0.75, turn));
    vec4 photoF = texture2D(tFront, vUv);
    if (isFront && photoF.a < 0.5) discard;
    vec3 col;
    if (facing < 0.0) {
      // avesso: gola de trás vista pela abertura; o resto fica escuro
      vec3 inside = isFront ? vec3(0.02) : texture2D(tInside, vIn).rgb;
      col = inside * mix(1.0, 0.7, turn) * exposure;
    } else {
      vec3 photo = isFront ? texture2D(tFront, uv).rgb : texture2D(tBack, uv).rgb;
      vec3 neutral = isFront ? texture2D(tFrontN, uv).rgb : texture2D(tBackN, uv).rgb;
      // dobras suaves: perturbam só a luz, não o contorno
      float f1 = sin(vObj.y * 0.011 + vObj.z * 0.034 + vObj.x * 0.012);
      float f2 = sin(vObj.y * -0.017 + vObj.z * 0.05 + vObj.x * 0.021 + 1.7);
      vec3 n = normalize(normalize(vN) + vec3(0.16 * f1 + 0.10 * f2, 0.06 * f2, 0.0));
      float key = max(dot(n, normalize(vec3(-0.35, 0.55, 0.8))), 0.0);
      float spec = pow(max(dot(n, normalize(vec3(-0.55, 0.35, 0.65))), 0.0), 9.0);
      float spec2 = pow(max(dot(n, normalize(vec3(0.7, 0.25, 0.55))), 0.0), 11.0);
      vec3 lit = neutral * (0.55 + 0.75 * key) + vec3(0.075, 0.085, 0.10) * spec
        + vec3(0.075, 0.078, 0.06) * spec2;
      float edge = pow(1.0 - clamp(dot(n, vView), 0.0, 1.0), 3.2);
      lit += rimColor * edge * 0.42;
      col = mix(photo, lit, turn) * exposure;
      float edgeRim = pow(1.0 - clamp(facing, 0.0, 1.0), 2.6);
      col += rimColor * edgeRim * rim;
    }
    gl_FragColor = vec4(col, isFront ? smoothstep(0.35, 0.65, photoF.a) : 1.0);
  }
`;

const TEXTURE_KEYS = [
  ["tFront", "front"],
  ["tFrontN", "frontNeutral"],
  ["tBack", "back"],
  ["tBackN", "backNeutral"],
  ["tInside", "inside"],
] as const;

/** Segura a renderização até as cinco texturas carregarem. */
const useTextures = (urls: GarmentTextures) => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Texturas da peça 3D"));
  const [loaded, setLoaded] = useState<Record<string, THREE.Texture> | null>(
    null,
  );
  const key = TEXTURE_KEYS.map(([, k]) => urls[k]).join("|");
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    Promise.all(key.split("|").map((u) => loader.loadAsync(u)))
      .then((list) => {
        if (!alive) return;
        const out: Record<string, THREE.Texture> = {};
        list.forEach((tex, i) => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.anisotropy = 8;
          out[TEXTURE_KEYS[i][0]] = tex;
        });
        setLoaded(out);
      })
      .catch((err) => cancelRender(err));
    return () => {
      alive = false;
    };
  }, [key, cancelRender]);
  // só libera depois do primeiro desenho com as texturas: liberar no carregamento
  // deixava quadros capturados sem a peça
  const drawn = useCallback(
    () => continueRender(handle),
    [continueRender, handle],
  );
  return { maps: loaded, drawn };
};

/**
 * Ângulo de um giro completo (graus) para um progresso linear 0–1:
 * demora mais de frente e de costas e passa rápido pelas laterais.
 */
export const turntableAngle = (progress: number, linger = 0.7) => {
  const p = Math.min(1, Math.max(0, progress));
  const soft = lerp(p, (1 - Math.cos(Math.PI * p)) / 2, 0.45);
  const k = (linger * Math.sin(4 * Math.PI * soft)) / (4 * Math.PI);
  return 360 * (soft - k);
};

export const Garment3D: React.FC<Garment3DProps> = ({
  shape,
  textures,
  angle,
  tilt = 0,
  scale = 1,
  offset = [0, 0],
  exposure = 1,
  rim = 0,
  rimColor = "#F2E53A",
  quality = 1.5,
}) => {
  const { width, height } = useVideoConfig();
  const { maps, drawn } = useTextures(textures);
  const geometries = useMemo(() => buildShape(shape), [shape]);
  const { artwork, pivot } = shape;
  const rad = (angle * Math.PI) / 180;
  const s = Math.abs(Math.sin(rad));
  const x = Math.min(1, Math.max(0, (s - 0.03) / 0.47));
  const turn = x * x * (3 - 2 * x);
  const color = useMemo(() => {
    const n = parseInt(rimColor.slice(1), 16);
    return new THREE.Vector3(n >> 16, (n >> 8) & 255, n & 255).divideScalar(
      255,
    );
  }, [rimColor]);
  const uniforms = useMemo(
    () => (maps ? makeUniforms(maps, color) : undefined),
    [maps, color],
  );
  // px de design (lado menor = 1080) → px da arte
  const unit = Math.min(artwork.width, artwork.height) / 1080;

  // o canvas só desenha ao montar ou ao trocar de quadro: monta com tudo pronto
  if (!maps || !uniforms) return null;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      dpr={quality}
      gl={{ antialias: true, alpha: true }}
      camera={{
        position: [0, 0, CAMERA],
        fov: (2 * Math.atan(artwork.height / 2 / CAMERA) * 180) / Math.PI,
        near: CAMERA / 4,
        far: CAMERA * 3,
      }}
    >
      <group
        position={[
          pivot[0] - artwork.width / 2 + offset[0] * unit,
          artwork.height / 2 - pivot[1] - offset[1] * unit,
          0,
        ]}
        rotation={[(tilt * Math.PI) / 180, rad, 0]}
        scale={scale}
      >
        {geometries.map((g, i) => (
          <mesh
            key={i}
            geometry={g}
            frustumCulled={false}
            onAfterRender={drawn}
          >
            <shaderMaterial
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              side={THREE.DoubleSide}
              alphaToCoverage
              uniforms={uniforms}
              uniforms-turn-value={turn}
              uniforms-exposure-value={exposure}
              uniforms-rim-value={rim}
            />
          </mesh>
        ))}
      </group>
    </ThreeCanvas>
  );
};

const makeUniforms = (
  maps: Record<string, THREE.Texture>,
  rimColor: THREE.Vector3,
) => ({
  ...Object.fromEntries(
    TEXTURE_KEYS.map(([name]) => [name, { value: maps[name] }]),
  ),
  turn: { value: 0 },
  exposure: { value: 1 },
  rim: { value: 0 },
  rimColor: { value: rimColor },
});
