// The camera: every frame is the mean of many renders, each from another point on the lens, at another
// instant of the open shutter, under another point of the lamp and of the sky. Depth of field, motion blur,
// soft shadows, ambient shade and smooth edges all come from that one mean.
import * as THREE from 'three';
export const W = 1920, H = 1080;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({
  uniforms, depthTest: false, depthWrite: false, ...extra,
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;${frag}`,
});
export class Lens {
  constructor(renderer) {
    this.r = renderer;
    const o = (w, h, type, extra) => new THREE.WebGLRenderTarget(w, h, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...extra });
    this.one = o(W, H, THREE.HalfFloatType, { depthBuffer: true });
    this.sum = o(W, H, THREE.FloatType);
    this.b = [o(480, 270, THREE.HalfFloatType), o(480, 270, THREE.HalfFloatType), o(240, 135, THREE.HalfFloatType), o(240, 135, THREE.HalfFloatType)];
    this.out = o(W, H, THREE.UnsignedByteType);
    this.add = pass('uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(6.))*k,1.);}', { a: { value: this.one.texture }, k: { value: 1 } },
      { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    this.bright = pass('uniform sampler2D a;void main(){vec3 c=vec3(0.);for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)c+=texture2D(a,v+(vec2(i,j)-.5)/vec2(1920.,1080.)).rgb;c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,2.2,l),1.);}', { a: { value: this.sum.texture } });
    this.blur = pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-14;i<=14;i++){float w=exp(-float(i*i)/70.);c+=w*texture2D(a,v+d*float(i)).rgb;s+=w;}gl_FragColor=vec4(c/s,1.);}', { a: { value: null }, d: { value: new THREE.Vector2() } });
    this.last = pass(`uniform sampler2D a,b1,b2,o;uniform float ex,fade,seed,vig,sat;
      vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b));float f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));const float s=.76;if(p<s)return c;
        const float d=1.-s;float n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=texture2D(a,v).rgb+.10*texture2D(b1,v).rgb+.13*texture2D(b2,v).rgb;vec2 q=(v-.5)*vec2(1.15,1.);c*=ex*(1.-vig*smoothstep(.1,.62,dot(q,q)*1.6));
        c=neutral(c);float l=dot(c,vec3(.21,.72,.07));c=max(mix(vec3(l),c,sat),0.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
        vec2 px=gl_FragCoord.xy;c+=((h(px+seed*17.)+h(px*1.7+seed*31.))-1.)*.017*(1.-.5*l);
        vec4 t=texture2D(o,v);c=mix(c*fade,t.rgb/max(t.a,1e-4),t.a);gl_FragColor=vec4(c,1.);}`,
      { a: { value: this.sum.texture }, b1: { value: this.b[0].texture }, b2: { value: this.b[2].texture }, o: { value: null }, ex: { value: 1 }, fade: { value: 1 }, seed: { value: 0 }, vig: { value: .35 }, sat: { value: 1.06 } });
    this.cam = new THREE.PerspectiveCamera(30, W / H, .1, 400);
  }
  draw(material, target) { quad.material = material; this.r.setRenderTarget(target); this.r.render(quad, flat); }
  /** pose(time) must put the scene in order for that instant and return {p, t, f, ap, foc, key, dome, look…}. */
  shoot(scene, pose, t, n, shutter, overlay) {
    const { r, cam } = this; r.autoClear = true; r.setClearColor(0, 1);
    r.setRenderTarget(this.sum); r.clear(); let s;
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      s = pose(t + shutter * ((((i * 7) % n) + .5) / n - .5), i, { a: halton(i + 1, 2), b: halton(i + 1, 3), c: halton(i + 1, 5), d: halton(i + 1, 7) });
      cam.fov = s.f; cam.position.copy(s.p); cam.up.set(s.roll ?? 0, 1, 0); cam.lookAt(s.t); cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(X, Y, Z);
      const a = 2 * Math.PI * (i * .61803 % 1), q = Math.sqrt((i + .5) / n) * s.ap, dx = Math.cos(a) * q, dy = Math.sin(a) * q, near = .1, F = s.foc ? s.foc.clone().sub(s.p).dot(Z.clone().negate()) : s.p.distanceTo(s.t);
      const top = near * Math.tan(s.f * Math.PI / 360), right = top * W / H, jx = (halton(i + 1, 2) - .5) * 2.4 * right / W, jy = (halton(i + 1, 3) - .5) * 2.4 * top / H, ox = -dx * near / F + jx, oy = -dy * near / F + jy;
      cam.position.addScaledVector(X, dx).addScaledVector(Y, dy); cam.updateMatrixWorld();
      cam.projectionMatrix.makePerspective(-right + ox, right + ox, top + oy, -top + oy, near, 400); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      r.setRenderTarget(this.one); r.autoClear = true; r.render(scene, cam);
      r.autoClear = false; this.add.uniforms.k.value = 1 / n; this.draw(this.add, this.sum);
    }
    r.autoClear = true;
    this.draw(this.bright, this.b[0]);
    const blur = (from, to, x, y) => { this.blur.uniforms.a.value = from.texture; this.blur.uniforms.d.value.set(x, y); this.draw(this.blur, to); };
    blur(this.b[0], this.b[1], .7 / 480, 0); blur(this.b[1], this.b[0], 0, .7 / 270); blur(this.b[0], this.b[3], 1.6 / 240, 0); blur(this.b[3], this.b[2], 0, 1.6 / 135);
    const u = this.last.uniforms; u.o.value = overlay; u.ex.value = s.ex; u.fade.value = s.fade; u.seed.value = Math.round(t * 30) % 97; u.vig.value = s.vig ?? .35;
    this.draw(this.last, this.out);
    const px = new Uint8Array(W * H * 4); r.readRenderTargetPixels(this.out, 0, 0, W, H, px); r.setRenderTarget(null); return px;
  }
}
