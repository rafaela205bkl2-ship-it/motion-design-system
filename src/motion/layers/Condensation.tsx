/**
 * Imagem vista por um vidro suado: gotas que refratam a foto (invertida dentro
 * da gota, como na óptica real), névoa entre elas e escorridos.
 * Observado em ref-005 (0,8–5,6 s): macro de rótulo coberto de condensação.
 * Anime `amount` de 1 a 0 para "limpar" o vidro.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { ShaderCanvas } from "../gl/ShaderCanvas";
import { useMotion } from "../MotionProvider";

export type CondensationProps = {
  /** URL da imagem (staticFile). */
  readonly src: string;
  /** Quantidade de gotas e névoa (0 = vidro limpo). */
  readonly amount?: number;
  /** Zoom sobre o enquadramento "cover" (1 = cobre a tela). */
  readonly zoom?: number;
  /** Centro do enquadramento em fração da imagem ([0,0] = canto superior esquerdo). */
  readonly focus?: readonly [number, number];
  /** Escala das gotas (1 = ~40 px de design). */
  readonly dropScale?: number;
  /** Força da refração. */
  readonly refraction?: number;
  /** Velocidade dos escorridos. */
  readonly speed?: number;
  readonly resolution?: number;
  /**
   * Desenha só o recorte: usa o alfa da imagem (WebP/PNG com alfa mínimo de 25%,
   * para a cor de fundo sobreviver). Serve para pôr um texto atrás do objeto:
   * a mesma cena sem `cutout`, o texto, e a cena de novo com `cutout`.
   */
  readonly cutout?: boolean;
};

const FRAGMENT = `
precision highp float;
uniform vec2 uRes,uImgRes,uFocus;uniform sampler2D uImg;uniform float uT,uAmt,uZoom,uDrop,uRef,uCut;
float h1(vec2 p){p=fract(p*vec2(234.34,435.35));p+=dot(p,p+34.23);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+11.));}
vec2 S;
vec3 im(vec2 p){return texture2D(uImg,uFocus+(p-.5)*S).rgb;}
vec3 bl(vec2 p,float r){vec3 c=im(p)*2.;for(int i=0;i<8;i++){float a=float(i)*.785;c+=im(p+vec2(cos(a),sin(a)*uRes.x/uRes.y)*r*(mod(float(i),2.)<.5?1.:.55));}return c/10.;}
void drop(vec2 f,float R,inout vec3 n){float l=length(f)/R;if(l<1.&&1.-l>n.z){n=vec3(f/R,1.-l);}}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float a=uRes.x/uRes.y,b=uImgRes.x/uImgRes.y;
 S=(a>b?vec2(1.,b/a):vec2(a/b,1.))/uZoom;
 vec2 q=vec2(uv.x,uv.y/a);vec3 n=vec3(0.);
 for(int L=0;L<3;L++){
  float fl=float(L);float sc=(L==0?7.:L==1?15.:32.)/uDrop;vec2 p=q*sc;vec2 id=floor(p);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 g=id+vec2(float(x),float(y));vec2 r=h2(g+fl*53.1);float on=h1(g*1.7+fl*9.);
   float keep=smoothstep(on-.05,on+.15,uAmt*(L==0?.5:L==1?.8:.95));
   if(keep<=0.)continue;
   vec2 f=p-g-.5-(r-.5)*.75;f.y*=.9;f.x*=1.+.12*sin(f.y*6.+r.x*6.);
   drop(f,(.12+.3*r.y*r.y+.06*fl)*keep,n);
  }
 }
 vec2 p=q*vec2(4.2,1.15)/uDrop;float cx=floor(p.x);float rc=h1(vec2(cx,3.));p.y+=uT*(.16+.2*rc)+rc*9.;
 vec2 g=vec2(cx,floor(p.y));vec2 r=h2(g+71.);vec2 f=vec2(fract(p.x)-.5-(r.x-.5)*.5,fract(p.y)-.25);
 float trail=0.;
 if(r.y>.55&&uAmt>.05){vec2 e=vec2(f.x/4.2,f.y/1.15)*uDrop;e.x+=sin(q.y*40.)*.003;drop(vec2(e.x,e.y*.8),.021*uDrop*min(1.,uAmt*1.4),n);
  trail=smoothstep(.013*uDrop,.004*uDrop,abs(e.x))*smoothstep(0.,.03,f.y)*smoothstep(.72,.1,f.y);}
 float fog=uAmt*(1.-trail*.9);
 vec3 c=mix(im(uv),bl(uv,.012),min(1.,fog*1.3));
 c=mix(c,c*.86+vec3(.16,.14,.11),fog*.5);
 if(n.z>0.){
  float hgt=sqrt(clamp(1.-dot(n.xy,n.xy),0.,1.));vec2 d=n.xy;
  vec3 rf=im(uv-d*uRef*(1.15-hgt*.6)*vec2(1.,a));
  float rim=smoothstep(.5,1.,length(d));
  rf*=1.08-.62*rim*smoothstep(-.7,.9,d.y);rf+=vec3(1.,.93,.78)*.34*rim*smoothstep(.2,1.,-d.y);
  rf+=vec3(1.,.98,.92)*smoothstep(.27,.1,length(d-vec2(-.34,.42)))*.95;
  c=mix(c,rf,smoothstep(0.,.12,n.z));
 }
 float k=uCut>.5?smoothstep(.3,.95,texture2D(uImg,uFocus+(uv-.5)*S).a):1.;gl_FragColor=vec4(c*k,k);
}`;

export const Condensation: React.FC<CondensationProps> = ({
  src,
  amount = 1,
  zoom = 1,
  focus = [0.5, 0.5],
  dropScale = 1,
  refraction = 0.16,
  speed = 1,
  resolution = 1,
  cutout = false,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  return (
    <ShaderCanvas
      src={src}
      fragment={FRAGMENT}
      resolution={resolution}
      uniforms={{
        uT: (frame / m.fps) * speed,
        uAmt: amount,
        uZoom: zoom,
        uFocus: [focus[0], 1 - focus[1]],
        uDrop: dropScale,
        uRef: refraction,
        uCut: cutout ? 1 : 0,
      }}
    />
  );
};
