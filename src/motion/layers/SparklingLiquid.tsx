/**
 * Líquido com gás e colarinho de espuma, gerado em WebGL (sem vídeo de banco).
 * `level` controla a altura: 0 = vazio, 1 = superfície no topo, >1.1 = submerso.
 * Animar o nível transforma a camada em transição de "encher a tela".
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { hexToVec3, ShaderCanvas } from "../gl/ShaderCanvas";
import { useMotion } from "../MotionProvider";

export type SparklingLiquidProps = {
  /** Altura da superfície em fração da tela. */
  readonly level?: number;
  /** Espessura da espuma em fração da tela. */
  readonly foam?: number;
  /** Cores do fundo ao brilho. */
  readonly deep?: string;
  readonly mid?: string;
  readonly light?: string;
  readonly foamColor?: string;
  /** Densidade das bolhas (0–1). */
  readonly bubbles?: number;
  /** Multiplica a velocidade das bolhas e da luz. */
  readonly speed?: number;
  /** Agitação da superfície (0–1). */
  readonly turbulence?: number;
  /** Desloca o tempo interno, em segundos. */
  readonly timeOffset?: number;
  readonly resolution?: number;
};

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;uniform float uT,uLevel,uFoam,uBub,uTurb;uniform vec3 uDeep,uMid,uLight,uFoamC;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+17.));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float ar=uRes.y/uRes.x;vec2 q=vec2(uv.x,uv.y*ar);
 float w=sin(uv.x*5.+uT*2.1)*.008+sin(uv.x*11.-uT*3.3)*.004+(ns(vec2(uv.x*4.,uT*1.6))-.5)*.05*uTurb;
 float surf=uLevel+w;float top=surf+uFoam*(.8+.4*ns(vec2(uv.x*7.,uT*.5+3.)));
 vec3 col=vec3(0.);float al=0.;
 if(uv.y<surf){
  al=1.;float d=clamp((surf-uv.y)/1.05,0.,1.);
  float glow=exp(-pow((uv.x-.56)*1.9,2.))*(1.-.45*d);
  col=mix(uMid,uDeep,smoothstep(.15,1.1,d+.25*abs(uv.x-.5)*2.));
  col=mix(col,uLight,glow*.62);
  float c=fb(vec2(q.x*2.6+uT*.12,q.y*1.1-uT*.22)+fb(q*2.+uT*.1)*1.1);
  col+=uLight*pow(c,4.)*.75;col*=.86+.3*c;
  for(int L=0;L<5;L++){
   float fl=float(L);float sc=5.+fl*4.5;float v=(.34+.1*fl)*(1.-.09*fl);
   vec2 p=q*sc;p.y-=uT*v*sc*.55;p.x+=sin(uT*1.4+q.y*7.+fl*2.)*.16;
   vec2 id=floor(p);vec2 r=h2(id+fl*31.7);
   if(r.x>1.-uBub*(.34+.05*fl)){
    vec2 f=fract(p)-.5-(r-.5)*.42;float R=.07+.17*r.y;float l=length(f)/R;
    float aa=2.5*sc/uRes.x/R;float inn=1.-smoothstep(1.-aa,1.+aa,l);
    float rim=smoothstep(.55,.98,l)*inn;float up=.55+.45*dot(normalize(f+1e-4),vec2(-.5,.85));
    float hi=1.-smoothstep(.0,.3,length(f/R-vec2(-.36,.42)));
    float k=1.-fl*.13;
    col=mix(col,col*1.22+uLight*.1,inn*.45*k);
    col+=(rim*up*vec3(1.,.9,.62)*.85+hi*vec3(1.,.97,.86)*.95)*k*(.6+.4*r.x);
   }
  }
  float e=smoothstep(.05,0.,surf-uv.y);col=mix(col,uFoamC,e*.55);
 }else if(uv.y<top){
  al=smoothstep(0.,.0035,top-uv.y);
  vec2 a=cell(q*38.+vec2(0.,-uT*.7)),b=cell(q*84.+vec2(3.,-uT*.9));
  float edge=smoothstep(.0,.22,a.y-a.x)*.65+smoothstep(0.,.25,b.y-b.x)*.35;
  float s=clamp((uv.y-surf)/max(uFoam,.001),0.,1.);
  col=uFoamC*(.88+.07*s+.06*edge);col=mix(col,mix(uFoamC,uLight,.75),(1.-s)*(1.-s)*.42*(1.-edge*.4));
 }
 gl_FragColor=vec4(clamp(col,0.,1.)*al,al);
}`;

export const SparklingLiquid: React.FC<SparklingLiquidProps> = ({
  level = 1.2,
  foam = 0.08,
  deep = "#8F3D04",
  mid = "#E08A0B",
  light = "#FFCB45",
  foamColor = "#FFF4DC",
  bubbles = 0.7,
  speed = 1,
  turbulence = 0.5,
  timeOffset = 0,
  resolution = 1,
}) => {
  const frame = useCurrentFrame();
  const m = useMotion();
  return (
    <ShaderCanvas
      fragment={FRAGMENT}
      resolution={resolution}
      uniforms={{
        uT: (frame / m.fps + timeOffset) * speed,
        uLevel: level,
        uFoam: foam,
        uBub: bubbles,
        uTurb: turbulence,
        uDeep: hexToVec3(deep),
        uMid: hexToVec3(mid),
        uLight: hexToVec3(light),
        uFoamC: hexToVec3(foamColor),
      }}
    />
  );
};
