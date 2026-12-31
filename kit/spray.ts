// The press of the poster films. Every surface has three inks, and how far it faces the light decides between them.
// The change from one ink to the next is a spray of dots, the grain of a stone or a cut, never a smooth ramp.
import * as THREE from 'three';

export type Three = [string, string, string];
export const HOW = { spray: 0, stone: 1, cut: 2 } as const;
export const all = {
  sun: { value: new THREE.Vector3(-0.4, 0.7, 0.6).normalize() },
  haze: { value: new THREE.Color('#000') },
  reach: { value: new THREE.Vector2(1e4, 2e4) },
  px: { value: 1.3 },
  how: { value: 0 },
};
const HASH = `float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float dots(vec2 f,float px){return .62*hash(floor(f/px))+.38*hash(floor(f/(px*2.3))+91.);}
float soft_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float grain(vec2 f,float px,int how){return how==0?dots(f,px):how==1?.55*soft_(f/(px*1.5))+.45*dots(f,px):.5+.5*sin((f.x*.34+f.y)/(px*2.6)+1.6*soft_(f/(px*34.)));}`;
const VERT = `varying vec3 vN,vP,vL,vV;varying vec2 vUv;
#ifdef USE_INSTANCING_COLOR
varying vec3 vI;
#endif
void main(){vUv=uv;vL=position;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));
#ifdef USE_INSTANCING_COLOR
vI=instanceColor;
#endif
vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `uniform vec3 sun,haze,dark,mid,light,rim;uniform vec2 reach,span;uniform vec4 ramp;uniform float px,spray,rimly,op,even,cut;uniform int how;uniform sampler2D map;varying vec3 vN,vP,vL,vV;varying vec2 vUv;
#if defined(USE_INSTANCING_COLOR)||defined(USE_COLOR)
varying vec3 vI;
#endif
${HASH}
void main(){vec3 n=normalize(vN),v=normalize(vV);if(!gl_FrontFacing)n=-n;
float f=mix(dot(n,sun)*.5+.5,.5,even);f=clamp((f-span.x)/(span.y-span.x)+dot(vL,ramp.xyz)+ramp.w,0.,1.);
float g=grain(gl_FragCoord.xy,px,how)-.5;float s=clamp(f+g*spray*4.*f*(1.-f),0.,1.);
if(how==1)s=mix(s,floor(s*4.+.5)/4.,.55);if(how==2){float q=f*2.+g*spray*.9;s=clamp(floor(q+.5)/2.,0.,1.);}
vec3 c=s<.5?mix(dark,mid,s*2.):mix(mid,light,s*2.-1.);
#if defined(USE_INSTANCING_COLOR)||defined(USE_COLOR)
c*=vI;
#endif
#ifdef HAS_MAP
vec4 t=texture2D(map,vUv);if(t.a<.02)discard;c=t.rgb*mix(vec3(1.),c,cut);float a=t.a*op;
#else
float a=op;
#endif
float r=pow(1.-abs(dot(n,v)),3.)*rimly;c=mix(c,rim,clamp(r+g*.25*r,0.,1.));
float d=smoothstep(reach.x,reach.y,length(vV));d=clamp(d+g*2.*d*(1.-d),0.,1.);
gl_FragColor=vec4(mix(c,haze,d),a);}`;
const col = (c: string) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace);
export interface InkHow {
  /** Where the dark ink ends and the light one begins, 0 to 1. Close together is hard metal, far apart is a soft wall. */
  span?: [number, number];
  /** Lighter along the thing itself: x, y, z and a constant. */
  ramp?: [number, number, number, number];
  spray?: number;
  rim?: string;
  rimly?: number;
  /** 1: no shading at all. */
  even?: number;
  map?: THREE.Texture;
  /** How much of the shading lies on what is printed. */
  cut?: number;
  clear?: boolean;
  nohaze?: boolean;
}
/** Ink for a surface: [dark, middle, light]. */
export function ink(inks: readonly string[], o: InkHow = {}): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    transparent: !!o.clear,
    depthWrite: !o.clear || !!o.map,
    defines: o.map ? { HAS_MAP: 1 } : {},
    uniforms: {
      ...all,
      dark: { value: col(inks[0]!) },
      mid: { value: col(inks[1]!) },
      light: { value: col(inks[2] ?? inks[1]!) },
      rim: { value: col(o.rim ?? '#ffffff') },
      rimly: { value: o.rimly ?? 0 },
      span: { value: new THREE.Vector2(...(o.span ?? [0.3, 0.95])) },
      ramp: { value: new THREE.Vector4(...(o.ramp ?? [0, 0, 0, 0])) },
      spray: { value: o.spray ?? 0.6 },
      even: { value: o.even ?? 0 },
      cut: { value: o.cut ?? 0.5 },
      op: { value: 1 },
      map: { value: o.map ?? null },
    },
  });
  if (o.nohaze) m.uniforms.reach = { value: new THREE.Vector2(1e5, 2e5) };
  return m;
}
export const flat = (c: string, o: InkHow = {}) => ink([c, c, c], { spray: 0, ...o });
export type Glow = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> & { k: { value: number } };
/** A soft light, sprayed on: a plane that faces the lens. `cone` is a beam from its upper edge. */
export function glow(c: string, size: number | [number, number], strength = 1, how: 'round' | 'cone' = 'round'): Glow {
  const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { ...all, c: { value: col(c) }, k: { value: strength } },
      vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 c;uniform float k,px;uniform int how;varying vec2 u;${HASH}void main(){float f=${
        how === 'cone'
          ? '(1.-smoothstep(.72,1.,abs(u.x)/max(.02,mix(1.,.06,u.y*.5+.5))))*smoothstep(-1.,1.,u.y)*(.35+.65*smoothstep(-1.,1.,u.y))'
          : 'pow(max(0.,1.-length(u)),2.)'
      };float g=dots(gl_FragCoord.xy,px)-.5;f*=k;f=clamp(f+g*1.7*f*(1.-f),0.,1.);gl_FragColor=vec4(c,f);}`,
    }),
    g = new THREE.Mesh(new THREE.PlaneGeometry(...(Array.isArray(size) ? size : ([size, size] as const))), m) as unknown as Glow;
  g.k = m.uniforms.k as { value: number };
  g.userData.faces = true;
  g.userData.glow = true;
  return g;
}
const PASS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export const sky = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    ...all,
    a: { value: new THREE.Color() },
    b: { value: new THREE.Color() },
    c: { value: new THREE.Color() },
    at: { value: 0.5 },
    disc: { value: new THREE.Vector3() },
    dc: { value: new THREE.Color() },
    halo: { value: 0 },
    rays: { value: 0 },
    turn: { value: 0 },
    many: { value: 9 },
    size: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: PASS,
  fragmentShader: `uniform vec3 a,b,c,dc,disc;uniform float at,halo,rays,turn,many,px;uniform int how;uniform vec2 size;varying vec2 u;${HASH}
  void main(){float g=grain(gl_FragCoord.xy,px,how)-.5;float y=clamp(u.y+g*.16,0.,1.);vec3 k=y<at?mix(c,b,smoothstep(0.,1.,y/at)):mix(b,a,smoothstep(0.,1.,(y-at)/(1.-at)));
  vec2 p=(u-disc.xy)*vec2(size.x/size.y,1.);float d=length(p);
  if(rays>0.){float w=abs(fract(atan(p.y,p.x)/6.28318*many+turn)-.5)*2.;float r=smoothstep(.46,.54,w)*rays*(1.-smoothstep(.1,1.25,d));r=clamp(r+g*1.6*r*(1.-r),0.,1.);k=mix(k,dc,r);}
  float h=halo*pow(max(0.,1.-d/(disc.z*3.2+.001)),2.);h=clamp(h+g*1.6*h*(1.-h),0.,1.);k=mix(k,dc,h);
  if(disc.z>0.)k=mix(k,dc,1.-smoothstep(disc.z-.0015,disc.z+.0015,d+g*.002));gl_FragColor=vec4(k,1.);}`,
});
export interface Sky {
  /** From the top to the horizon. */
  inks: Three;
  at?: number;
  /** Sun or moon: x and y from the lower left corner, 0 to 1, and its size. */
  disc?: [number, number, number];
  ink?: string;
  halo?: number;
  rays?: number;
  turn?: number;
  many?: number;
}
export function paintSky(s: Sky) {
  const u = sky.uniforms;
  u.a!.value = col(s.inks[0]);
  u.b!.value = col(s.inks[1]);
  u.c!.value = col(s.inks[2]);
  u.at!.value = s.at ?? 0.45;
  u.disc!.value.set(...(s.disc ?? [0.5, 0.6, 0]));
  u.dc!.value = col(s.ink ?? '#ffffff');
  u.halo!.value = s.halo ?? 0;
  u.rays!.value = s.rays ?? 0;
  u.turn!.value = s.turn ?? 0;
  u.many!.value = Math.round(s.many ?? 9);
}
/** Ink on paper: a margin that was never cut quite straight, the grain, and dots where the ink did not take. */
export const print = new THREE.ShaderMaterial({
  depthTest: false,
  uniforms: {
    t: { value: null },
    n: { value: 1 },
    over: { value: null },
    size: { value: new THREE.Vector2() },
    margin: { value: 34 },
    black: { value: 0 },
    paper: { value: new THREE.Color() },
    k: { value: 1 },
  },
  vertexShader: PASS,
  fragmentShader: `uniform sampler2D t,over;uniform float n,margin,black,k;uniform vec2 size;uniform vec3 paper;varying vec2 u;${HASH}
  void main(){vec2 p=u*size/k;vec3 c=texture2D(t,u).rgb/n;vec4 o=texture2D(over,u);c=c*(1.-o.a)+o.rgb;c*=1.-black;
  float a=soft_(p*.9),b=soft_(p*.21+7.),d=soft_(p*vec2(.03,.05)+3.),h=hash(floor(p*1.6));
  c+=(a-.5)*.035+(b-.5)*.022+(h-.5)*.03;c=mix(c,paper,.05*smoothstep(.8,.97,a*.6+h*.4));c*=.985+.03*d;
  vec2 e=min(p,size/k-p)-margin-(a-.5)*1.6;float in_=smoothstep(-.6,.6,min(e.x,e.y));vec3 q=paper*(.965+.05*d)+(a-.5)*.03+(h-.5)*.02;
  gl_FragColor=vec4(mix(q,c,in_),1.);}`,
});
export const paperIs = (c: string) => {
  print.uniforms.paper!.value = col(c);
};
export const mixed = (a: string, b: string, k: number) => `#${col(a).lerp(col(b), k).getHexString(THREE.LinearSRGBColorSpace)}`;
/** Three inks out of one colour: its shade is cold and dark, its light is warm. */
export const three = (c: string, metal = false): Three => [mixed(c, '#070f1a', metal ? 0.72 : 0.62), c, mixed(c, '#fff1d0', metal ? 0.72 : 0.5)];
/** Everything built from the kit's surfaces is printed with the inks of the press. */
export function inked(o: THREE.Object3D) {
  const done = new Map<THREE.Material, THREE.Material>();
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    if (!m.isMesh || m.userData.glow) return;
    const one = (q: THREE.Material): THREE.Material => {
      if ((q as THREE.ShaderMaterial).isShaderMaterial) return q;
      const old = done.get(q);
      if (old) return old;
      const p = q as THREE.MeshPhysicalMaterial,
        c = `#${(p.color ?? new THREE.Color('#fff')).getHexString()}`,
        lit = (q as THREE.MeshBasicMaterial).isMeshBasicMaterial,
        wood = p.userData.wood as string | undefined,
        // What is printed on a thing stays; the weave of a cloth or the grain of leather does not, the press has a grain of its own.
        map = wood || (p.map && !m.userData.printed && !lit && !(p.map as THREE.CanvasTexture).isCanvasTexture) ? undefined : (p.map ?? undefined);
      if (map) {
        map.colorSpace = THREE.NoColorSpace;
        map.needsUpdate = true;
      }
      const made = map
        ? ink(['#c9b48c', '#f7ecd4', '#ffffff'], {
            map,
            cut: lit ? 0 : 0.8,
            even: lit ? 1 : 0.45,
            clear: p.transparent || p.alphaTest > 0,
            span: [0.1, 0.6],
            spray: 0.35,
          })
        : lit
          ? flat(c)
          : ink(three(wood ?? c, (p.metalness ?? 0) > 0.5), {
              span: (p.metalness ?? 0) > 0.5 ? [0.22, 0.8] : [0.25, 0.95],
              clear: p.transparent && p.opacity < 0.9,
            });
      if (p.transparent && p.opacity < 0.9 && !map) made.uniforms.op!.value = Math.max(0.35, p.opacity);
      made.userData.was = q;
      done.set(q, made);
      return made;
    };
    m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
  });
  return o;
}
