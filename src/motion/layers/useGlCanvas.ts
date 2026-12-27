/**
 * Canvas WebGL sincronizado com o quadro do Remotion (uso interno das camadas).
 * Desenha um retângulo com o fragment shader dado. O resultado depende só do
 * quadro atual, então a renderização em paralelo é determinística.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDelayRender } from "remotion";

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/** Ruído de valor + fbm, compartilhado pelos shaders. */
export const GLSL_NOISE = `precision highp float;
varying vec2 uv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;

type Uniforms = Record<string, readonly number[]>;
type Ctx = { gl: WebGLRenderingContext; program: WebGLProgram };

const compile = (gl: WebGLRenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Falha ao compilar shader");
  }
  return shader;
};

export const useGlCanvas = (
  fragment: string,
  uniforms: Uniforms,
  src?: string,
) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ctx = useRef<Ctx | null>(null);
  const [ready, setReady] = useState(false);
  const { delayRender, continueRender, cancelRender } = useDelayRender();

  useEffect(() => {
    const handle = delayRender("Preparando camada WebGL");
    let cancelled = false;
    const setup = async () => {
      const gl = ref.current?.getContext("webgl", {
        preserveDrawingBuffer: true,
        premultipliedAlpha: true,
      });
      if (!gl) throw new Error("WebGL indisponível (use --gl=swangle)");
      const program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      if (src) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = src;
        await img.decode();
        if (cancelled) return;
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        for (const [k, v] of [
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        ]) {
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        }
        gl.uniform2f(
          gl.getUniformLocation(program, "image"),
          img.naturalWidth,
          img.naturalHeight,
        );
      }
      ctx.current = { gl, program };
      setReady(true);
    };
    setup()
      .then(() => continueRender(handle))
      .catch((e) => {
        if (cancelled) continueRender(handle);
        else cancelRender(e);
      });
    return () => {
      cancelled = true;
      ctx.current = null;
      continueRender(handle);
    };
  }, [fragment, src, delayRender, continueRender, cancelRender]);

  useLayoutEffect(() => {
    if (!ready || !ctx.current) return;
    const { gl, program } = ctx.current;
    const { width, height } = gl.canvas;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(gl.getUniformLocation(program, "res"), width, height);
    for (const [name, v] of Object.entries(uniforms)) {
      const loc = gl.getUniformLocation(program, name);
      if (v.length === 1) gl.uniform1f(loc, v[0]);
      else if (v.length === 2) gl.uniform2f(loc, v[0], v[1]);
      else gl.uniform3f(loc, v[0], v[1], v[2]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  });

  return ref;
};
