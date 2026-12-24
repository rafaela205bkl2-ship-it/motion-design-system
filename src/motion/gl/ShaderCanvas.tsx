/**
 * Canvas WebGL determinístico: desenha um fragment shader no quadro atual.
 *
 * Por que um contexto compartilhado: o Chrome limita ~16 contextos WebGL, e
 * `zoomBlur` monta várias cópias da mesma cena. Aqui um único contexto desenha
 * e o resultado é copiado para o canvas 2D de cada instância; cópias com os
 * mesmos valores reaproveitam o último desenho.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { useDelayRender, useVideoConfig } from "remotion";

export type ShaderUniforms = Record<string, number | readonly number[]>;

export type ShaderCanvasProps = {
  /** Fragment shader GLSL ES 1.0. Recebe `uRes` (px) e, com imagem, `uImg` e `uImgRes`. */
  readonly fragment: string;
  readonly uniforms: ShaderUniforms;
  /** Imagem opcional, disponível como `uImg`. */
  readonly src?: string;
  /** Fração da resolução em que o shader roda (0.5 = 4x mais rápido). */
  readonly resolution?: number;
  readonly style?: React.CSSProperties;
};

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

type Shared = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  programs: Map<string, WebGLProgram>;
  textures: Map<string, WebGLTexture>;
  lastKey: string;
};
let shared: Shared | null = null;

const getShared = (): Shared => {
  if (shared && !shared.gl.isContextLost()) return shared;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    preserveDrawingBuffer: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl)
    throw new Error("WebGL indisponível: renderize com --gl=swangle ou angle.");
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  shared = {
    canvas,
    gl,
    programs: new Map(),
    textures: new Map(),
    lastKey: "",
  };
  return shared;
};

const getProgram = (s: Shared, fragment: string): WebGLProgram => {
  const cached = s.programs.get(fragment);
  if (cached) return cached;
  const { gl } = s;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  s.programs.set(fragment, program);
  return program;
};

const getTexture = (s: Shared, src: string, image: HTMLImageElement) => {
  const { gl } = s;
  const cached = s.textures.get(src);
  if (cached) return cached;
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    image as TexImageSource,
  );
  s.textures.set(src, texture);
  return texture;
};

export const ShaderCanvas: React.FC<ShaderCanvasProps> = ({
  fragment,
  uniforms,
  src,
  resolution = 1,
  style,
}) => {
  const { width, height } = useVideoConfig();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const ref = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const w = Math.round(width * resolution);
  const h = Math.round(height * resolution);

  useLayoutEffect(() => {
    if (!src) return;
    const handle = delayRender(`Textura ${src}`);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      continueRender(handle);
    };
    img.onerror = () => cancelRender(new Error(`Falha ao carregar ${src}`));
    img.src = src;
    return () => continueRender(handle);
  }, [src, delayRender, continueRender, cancelRender]);

  useLayoutEffect(() => {
    const target = ref.current?.getContext("2d");
    if (!target || (src && !image)) return;
    const s = getShared();
    const { gl } = s;
    const key = `${w}x${h}|${src ?? ""}|${JSON.stringify(uniforms)}|${fragment.length}|${fragment.slice(0, 80)}`;
    if (key !== s.lastKey) {
      if (s.canvas.width !== w || s.canvas.height !== h) {
        s.canvas.width = w;
        s.canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const program = getProgram(s, fragment);
      gl.useProgram(program);
      const loc = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(program, "uRes"), w, h);
      for (const [name, value] of Object.entries(uniforms)) {
        const u = gl.getUniformLocation(program, name);
        if (typeof value === "number") gl.uniform1f(u, value);
        else if (value.length === 2) gl.uniform2fv(u, [...value]);
        else gl.uniform3fv(u, [...value]);
      }
      if (src && image) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, getTexture(s, src, image));
        gl.uniform1i(gl.getUniformLocation(program, "uImg"), 0);
        gl.uniform2f(
          gl.getUniformLocation(program, "uImgRes"),
          image.naturalWidth,
          image.naturalHeight,
        );
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      s.lastKey = key;
    }
    target.clearRect(0, 0, w, h);
    target.drawImage(s.canvas, 0, 0);
  });

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        ...style,
      }}
    />
  );
};

/** "#RRGGBB" → [r, g, b] em 0–1, para uniforms. */
export const hexToVec3 = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
