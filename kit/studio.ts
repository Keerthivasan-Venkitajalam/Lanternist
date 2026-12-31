// Light, lens and shutter. Every picture is the average of many, each with the lamps, the lens and the moment moved a little.
// That is where soft shadows, light from the whole sky, blur in front and behind, and blur of movement come from. None of it is painted on.
import * as THREE from 'three';
import { press, shapes } from './press.ts';
import { stand, type Full } from './camera.ts';
import { BOARDS, boards, surface, type Surface } from './materials.ts';
import type { Lamp, Light } from './lights.ts';
export { LIGHTS, type Lamp, type Light } from './lights.ts';

export interface Room {
  kind: 'cove' | 'table' | 'wet' | 'dark' | 'none';
  colour: string;
  surface?: Surface;
  wall?: string;
  every?: number;
}
/** How much of a part of the picture is taken: by something printed, by a thing that stands up, or by any thing at all. */
export type Cover = (b: { x: number; y: number; w: number; h: number }, what: 'printed' | 'high' | 'any') => number;
export interface Finish {
  grain: number;
  vignette: number;
  bloom: number;
  /** From which brightness on a thing glows. White paper does not, a lamp does. */
  cut?: number;
  contrast: number;
  colour: number;
  shadows?: string;
  lights?: string;
  film: boolean;
}
const halton = (i: number, b: number) => {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};
const towards = (yaw: number, pitch: number) => {
  const y = (yaw * Math.PI) / 180,
    p = (pitch * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));
};
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

/** For one thing alone on a page: a large soft window from the left, a bright edge from behind, dark in between. */
export const ALONE: Light = {
  key: { yaw: -42, pitch: 46, size: 0.4, power: 1.05, colour: '#ffeed6' },
  rim: { yaw: 148, pitch: 30, size: 0.3, power: 1.5, colour: '#dfe9ff' },
  sky: { power: 0.16, colour: '#c9d6ee' },
  shine: 0.95,
  exposure: 1.05,
  haze: 0,
};
export class Studio {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  root = new THREE.Group();
  room = new THREE.Group();
  gpu: string;
  points: { light: THREE.PointLight; size: number }[] = [];
  private gl: WebGL2RenderingContext;
  private camera = new THREE.PerspectiveCamera();
  private suns: THREE.DirectionalLight[];
  private quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2));
  private board = new THREE.Scene();
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private one?: THREE.WebGLRenderTarget;
  private sum?: THREE.WebGLRenderTarget;
  private b1?: THREE.WebGLRenderTarget;
  private b2?: THREE.WebGLRenderTarget;
  private shape?: THREE.WebGLRenderTarget;
  /** How the room comes on the picture: film, or drawn in one of four ways. */
  press: { kind: number; ink: string; paper: string; accent: string; tones: string[] } = { kind: 0, ink: '#000', paper: '#fff', accent: '#f00', tones: [] };
  private wet = 0;
  private back = new THREE.Color();
  private probe = new Float32Array(4);
  private paper?: THREE.CanvasTexture;
  private env?: THREE.Texture;
  private floor?: THREE.Mesh;
  private add = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, k: { value: 1 } },
    vertexShader: vs,
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=min(texture2D(t,u),vec4(24.))*k;}',
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    depthTest: false,
    depthWrite: false,
  });
  private blur = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 0 }, n: { value: 1 } },
    vertexShader: vs,
    fragmentShader:
      'uniform sampler2D t;uniform vec2 d;uniform float cut,n;varying vec2 u;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-16;i<=16;i++){float k=exp(-float(i*i)/90.);s+=max(texture2D(t,u+d*float(i)).rgb/n-cut,0.)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',
    depthTest: false,
  });
  /** Develops one thing with nothing behind it. */
  private clear = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, n: { value: 1 }, exposure: { value: 1 } },
    vertexShader: vs,
    depthTest: false,
    fragmentShader: `uniform sampler2D t;uniform float n,exposure;varying vec2 u;
    vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}vec3 tone(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec4 q=texture2D(t,u)/n;float a=clamp(q.a,0.,1.);gl_FragColor=vec4(s(tone(q.rgb/max(a,.001)*exposure))*a,a);}`,
  });
  private alone = new THREE.Group();
  private ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.42 }));
  private through = 1;
  private show = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: null },
      b: { value: null },
      n: { value: 1 },
      seed: { value: 0 },
      black: { value: 0 },
      aspect: { value: 1.78 },
      exposure: { value: 1 },
      grain: { value: 1 },
      vig: { value: 1 },
      bloom: { value: 1 },
      contrast: { value: 1 },
      colour: { value: 1 },
      film: { value: 1 },
      haze: { value: 0 },
      tilt: { value: 0 },
      pool: { value: 0 },
      mid: { value: new THREE.Vector2(0.5, 0.5) },
      from: { value: new THREE.Vector2() },
      lo: { value: new THREE.Color('#808080') },
      hi: { value: new THREE.Color('#808080') },
      air: { value: new THREE.Color() },
    },
    vertexShader: vs,
    depthTest: false,
    fragmentShader: `uniform sampler2D t,b;uniform float n,seed,black,aspect,exposure,grain,vig,bloom,contrast,colour,film,haze,tilt,pool;uniform vec2 mid,from;uniform vec3 lo,hi,air;varying vec2 u;
    vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}vec3 tone(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+seed*.137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 seen(){float r=tilt*pow(smoothstep(.09,.5,abs(u.y-.5)),1.2);if(r<.0004)return texture2D(t,u).rgb;vec3 s=vec3(0.);float a=h(gl_FragCoord.xy)*6.283;for(int i=0;i<48;i++){float f=sqrt((float(i)+.5)/48.)*r,g=float(i)*2.39996+a;s+=min(texture2D(t,u+vec2(cos(g)/aspect,sin(g))*f).rgb/n,vec3(6.));}return s/48.*n;}
    void main(){vec3 c=seen()/n*exposure;vec3 g=texture2D(b,u).rgb;c+=g*.5*bloom+air*haze*.05;vec2 q=(u-.5)*vec2(aspect,1.);c*=1.-.3*vig*smoothstep(.3,1.05,length(q));vec2 o=(u-mid)*vec2(aspect,1.);c*=mix(1.,(.46+.64*exp(-dot(o,o)*1.9))*(1.+.22*dot(q,from)),pool);c=film>.5?s(tone(c)):s(clamp(c,0.,1.));
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,colour);c=clamp(mix(vec3(.5),c,contrast),0.,1.);c+=(lo-.5019)*.5*(1.-l)*(1.-l)+(hi-.5019)*.5*l*l;float d=h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.3)-1.;c+=d*(.006+.035*grain*(.35+.65*(1.-abs(l*2.-1.))));gl_FragColor=vec4(c*(1.-black),1.);}`,
  });
  constructor() {
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer = r;
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true;
    r.localClippingEnabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = true;
    this.gl = r.getContext() as WebGL2RenderingContext;
    const info = this.gl.getExtension('WEBGL_debug_renderer_info');
    this.gpu = info ? String(this.gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '?';
    this.suns = [0, 1, 2].map(() => {
      const l = new THREE.DirectionalLight('#fff', 1);
      l.castShadow = true;
      l.shadow.mapSize.set(2048, 2048);
      this.scene.add(l, l.target);
      return l;
    });
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.alone.visible = false;
    this.alone.add(this.ground);
    this.scene.add(this.root, this.room, this.alone);
    this.quad.frustumCulled = false;
    this.board.add(this.quad);
  }
  /** A room of its own colour with bright windows, for metal and glass to reflect. */
  reflections(light: Light, room: Room) {
    this.env?.dispose();
    const s = new THREE.Scene(),
      wall = new THREE.Color(room.wall ?? room.colour),
      shell = new THREE.Mesh(
        new THREE.BoxGeometry(20, 12, 20),
        new THREE.MeshBasicMaterial({ color: wall.multiplyScalar(room.kind === 'dark' || room.kind === 'wet' ? 0.5 : 0.75), side: THREE.BackSide }),
      );
    shell.position.y = 4;
    s.add(shell);
    const pane = (l: Lamp, w: number, h: number, power: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(l.colour).multiplyScalar(power), side: THREE.DoubleSide }),
      );
      m.position.copy(towards(l.yaw, l.pitch)).multiplyScalar(8);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    pane(light.key, 5, 5, 9 * Math.min(1.4, light.key.power));
    pane(light.rim, 2.2, 7, 12 * light.rim.power + 1);
    pane({ ...light.sky, yaw: 80, pitch: 8, size: 1 }, 1.4, 7, 4 * light.sky.power + 0.6);
    pane({ ...light.sky, yaw: 0, pitch: 89, size: 1 }, 7, 2, 4 * light.sky.power + 0.4);
    const g = new THREE.PMREMGenerator(this.renderer);
    this.env = g.fromScene(s, 0.02).texture;
    g.dispose();
  }
  /** Gloss and metal mirror the room. Dull things take only a little of it, or their shadows would be washed away. */
  mirror(o: THREE.Object3D, shine: number) {
    o.traverse((x) => {
      const m = (x as THREE.Mesh).material;
      for (const q of Array.isArray(m) ? m : m ? [m] : []) {
        const s = q as THREE.MeshPhysicalMaterial;
        if (!s.isMeshStandardMaterial) continue;
        s.envMap = this.env!;
        s.envMapIntensity = shine * (0.12 + 1.15 * s.metalness + 0.5 * s.clearcoat + 0.35 * (1 - s.roughness) ** 2);
        s.needsUpdate = true;
      }
    });
  }
  /** Every room is built once. A scene may stand in one of its own. */
  private rooms = new Map<string, { kids: THREE.Object3D[]; back: THREE.Color; floor?: THREE.Mesh; wet: number }>();
  private now = '';
  /** True if it was not built before. */
  build(room: Room): boolean {
    const key = JSON.stringify(room);
    if (key === this.now) return false;
    this.now = key;
    const old = this.rooms.get(key);
    if (old) {
      this.room.clear();
      if (old.kids.length) this.room.add(...old.kids);
      this.back.copy(old.back);
      this.wet = old.wet;
      if (old.floor) this.floor = old.floor;
      else delete this.floor;
      return false;
    }
    this.furnish(room);
    this.rooms.set(key, { kids: [...this.room.children], back: this.back.clone(), ...(this.floor ? { floor: this.floor } : {}), wet: this.wet });
    return true;
  }
  private furnish(room: Room) {
    this.room.clear();
    this.wet = 0;
    delete this.floor;
    const wall = new THREE.Color(room.wall ?? room.colour),
      dark = room.kind === 'dark' || room.kind === 'wet';
    this.back.copy(dark ? wall.clone().multiplyScalar(0.35) : wall);
    if (room.kind === 'none') return;
    const add = (m: THREE.Mesh) => {
      m.receiveShadow = true;
      this.room.add(m);
      return m;
    };
    if (room.kind === 'cove') {
      const p: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
      const R = 14,
        r = 6;
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * (Math.PI / 2);
        p.push(new THREE.Vector2(R + Math.sin(a) * r, r - Math.cos(a) * r));
      }
      p.push(new THREE.Vector2(R + r, 40));
      const m = surface(room.surface ?? 'plaster', room.colour, { every: room.every ?? 14, bump: 0.25 });
      m.side = THREE.BackSide;
      add(new THREE.Mesh(new THREE.LatheGeometry(p, 96), m));
    }
    if (room.kind === 'table') {
      const m = surface(room.surface ?? 'wood', room.colour, { every: room.every ?? 3 });
      this.floor = add(new THREE.Mesh(new THREE.PlaneGeometry(16, 16), m.userData.wood ? boards(m, 16 / BOARDS) : m));
      this.floor.rotation.x = -Math.PI / 2;
    }
    if (dark) {
      const haze = new THREE.Mesh(
        new THREE.SphereGeometry(60, 32, 24),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          uniforms: { c: { value: wall } },
          vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform vec3 c;varying vec3 p;void main(){float d=distance(normalize(p*vec3(1.,1.6,1.)),normalize(vec3(0.,.08,-1.)));gl_FragColor=vec4(c*(.16+1.1*exp(-d*d*2.2)),1.);}',
        }),
      );
      haze.renderOrder = -10;
      this.room.add(haze);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(90, 90),
        new THREE.ShaderMaterial({
          transparent: true,
          uniforms: { c: { value: wall.clone().multiplyScalar(0.18) }, k: { value: room.kind === 'wet' ? 0.62 : 0.93 } },
          vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
          fragmentShader:
            'uniform vec3 c;uniform float k;varying vec3 p;void main(){vec3 v=normalize(cameraPosition-p);float f=pow(1.-max(v.y,0.),4.);gl_FragColor=vec4(c,mix(k,k*.55,f)*(1.-smoothstep(5.,30.,length(p.xz))));}',
        }),
      );
      floor.rotation.x = -Math.PI / 2;
      this.floor = floor;
      this.room.add(floor);
      this.wet = 1;
    }
  }
  private size(w: number, h: number) {
    if (this.sum?.width === w && this.sum.height === h) return;
    this.renderer.setSize(w, h, false);
    for (const r of [this.one, this.sum, this.b1, this.b2]) r?.dispose();
    const make = (a: number, b: number, type: THREE.TextureDataType, depth = false) => new THREE.WebGLRenderTarget(a, b, { type, depthBuffer: depth });
    this.one = make(w, h, THREE.HalfFloatType, true);
    this.sum = make(w, h, THREE.FloatType);
    this.b1 = make(w >> 2, h >> 2, THREE.HalfFloatType);
    this.b2 = make(w >> 2, h >> 2, THREE.HalfFloatType);
  }
  private pass(m: THREE.Material, to: THREE.WebGLRenderTarget | null, clear = true) {
    this.quad.material = m;
    this.renderer.setRenderTarget(to);
    this.renderer.autoClear = clear;
    this.renderer.render(this.board, this.flat);
  }
  begin(w: number, h: number) {
    this.size(w, h);
    this.renderer.setRenderTarget(this.sum!);
    this.renderer.setClearColor('#000', 0);
    this.renderer.clear();
    this.count = 0;
  }
  private count = 0;
  /** Adds `n` pictures of the room as it stands now. */
  expose(view: Full, light: Light, n: number, w: number, h: number) {
    const s = stand(view, w / h),
      cam = this.camera,
      [key, rim, sky] = this.suns as [THREE.DirectionalLight, THREE.DirectionalLight, THREE.DirectionalLight],
      reach = Math.max(1.2, view.wide * 1.15),
      ahead = s.look.clone().sub(s.eye).normalize(),
      right = ahead.clone().cross(new THREE.Vector3(0, 1, 0));
    if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
    right.normalize();
    const above = right.clone().cross(ahead);
    above.applyAxisAngle(ahead, s.roll);
    cam.aspect = w / h;
    cam.fov = s.fov;
    cam.near = Math.max(0.01, s.dist * 0.05);
    cam.far = s.dist + 90;
    this.renderer.setClearColor(this.through ? this.back : '#000', this.through);
    const aim = (l: THREE.DirectionalLight, d: THREE.Vector3, power: number, colour: string) => {
      l.visible = power > 0.001;
      l.intensity = power * 3;
      l.color.set(colour);
      l.target.position.copy(s.look);
      l.position.copy(s.look).addScaledVector(d, reach * 4 + 6);
      l.target.updateMatrixWorld();
      const c = l.shadow.camera;
      c.left = c.bottom = -reach;
      c.right = c.top = reach;
      c.near = 0.1;
      c.far = reach * 8 + 14;
      c.updateProjectionMatrix();
      l.shadow.normalBias = (reach / 2048) * 1.5;
      l.shadow.bias = -0.0006;
    };
    const soft = (l: Lamp, a: number, b: number) => {
      const d = towards(l.yaw, l.pitch),
        x = new THREE.Vector3(0, 1, 0).cross(d).normalize(),
        y = d.clone().cross(x),
        r = l.size * Math.sqrt(a),
        q = b * Math.PI * 2;
      d.addScaledVector(x, r * Math.cos(q)).addScaledVector(y, r * Math.sin(q));
      d.y = Math.max(0.05, d.y);
      return d.normalize();
    };
    // The window: a wall with panes in it, between the lamp and the table. Nobody sees it, only what it does to the light.
    const wall = light.panes && this.glazed && !this.press.kind ? this.window() : undefined;
    if (wall) {
      wall.visible = true;
      wall.scale.setScalar(light.panes!);
    }
    for (let q = 0; q < n; q++) {
      const i = ++this.count,
        a = 2 * Math.PI * halton(i, 5),
        r = this.press.kind ? 0 : s.lens * Math.sqrt(halton(i, 7));
      cam.position
        .copy(s.eye)
        .addScaledVector(right, r * Math.cos(a))
        .addScaledVector(above, r * Math.sin(a));
      cam.up.copy(above);
      cam.lookAt(s.look);
      cam.setViewOffset(w, h, halton(i, 2) - 0.5, halton(i, 3) - 0.5, w, h);
      cam.updateProjectionMatrix();
      const sun = soft(light.key, halton(i, 3), halton(i, 11));
      aim(key, sun, light.key.power * (wall ? 1.35 : 1), light.key.colour);
      if (wall) {
        // It lies flat, as the table does, and goes along with the sample of the lamp: so its light falls on the same boards every time.
        wall.position.copy(this.pane).addScaledVector(sun, 5 / sun.y);
        wall.position.x += (halton(i, 7) - 0.5) * 0.14;
        wall.position.z += (halton(i, 13) - 0.5) * 0.14;
        wall.updateMatrixWorld(true);
      }
      aim(rim, soft(light.rim, halton(i, 5), halton(i, 13)), light.rim.power, light.rim.colour);
      const z = Math.sqrt(1 - halton(i, 2)),
        f = 2 * Math.PI * halton(i, 3),
        e = Math.sqrt(1 - z * z);
      aim(sky, new THREE.Vector3(e * Math.cos(f), Math.max(0.06, z), e * Math.sin(f)).normalize(), light.sky.power, light.sky.colour);
      for (const [j, p] of this.points.entries()) {
        p.light.userData.home ??= p.light.position.clone();
        const home = p.light.userData.home as THREE.Vector3;
        p.light.position.copy(home).add(new THREE.Vector3(halton(i + j, 2) - 0.5, halton(i + j, 3) - 0.5, halton(i + j, 5) - 0.5).multiplyScalar(p.size * 2));
      }
      const R = this.renderer;
      R.setRenderTarget(this.one!);
      R.autoClear = true;
      if (this.wet && this.floor) {
        const m = this.root.matrix;
        this.root.matrixAutoUpdate = false;
        m.set(1, (halton(i, 11) - 0.5) * 0.05, 0, 0, 0, -1, 0, 0, 0, (halton(i, 13) - 0.5) * 0.09, 1, 0, 0, 0, 0, 1);
        this.root.matrixWorldNeedsUpdate = true;
        this.floor.visible = false;
        R.shadowMap.enabled = false;
        R.render(this.scene, cam);
        R.shadowMap.enabled = true;
        m.identity();
        this.root.matrixWorldNeedsUpdate = true;
        this.floor.visible = true;
        R.autoClear = false;
        R.clearDepth();
        const sky0 = this.room.children[0]!;
        sky0.visible = false;
        R.render(this.scene, cam);
        sky0.visible = true;
      } else R.render(this.scene, cam);
      this.add.uniforms.t!.value = this.one!.texture;
      this.pass(this.add, this.sum!, false);
      if (i % 6 === 0) {
        R.setRenderTarget(this.sum!);
        this.gl.readPixels(0, 0, 1, 1, this.gl.RGBA, this.gl.FLOAT, this.probe);
      }
    }
    if (wall) wall.visible = false;
    cam.clearViewOffset();
    if (this.press.kind) this.outline(cam, s, above, w, h);
    for (const p of this.points)
      if (p.light.userData.home) {
        p.light.position.copy(p.light.userData.home as THREE.Vector3);
        delete p.light.userData.home;
      }
  }
  /** The bare shapes, for the pen to follow. Light and see-through things have no outline. */
  private outline(cam: THREE.PerspectiveCamera, s: { eye: THREE.Vector3; look: THREE.Vector3; dist: number }, above: THREE.Vector3, w: number, h: number) {
    if (this.shape?.width !== w || this.shape.height !== h) {
      this.shape?.dispose();
      this.shape = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    }
    cam.position.copy(s.eye);
    cam.up.copy(above);
    cam.lookAt(s.look);
    cam.updateProjectionMatrix();
    const hidden: THREE.Object3D[] = [],
      real: THREE.Object3D[] = [];
    this.scene.traverseVisible((o) => {
      if (o.userData.real) {
        real.push(o);
        return;
      }
      const m = [(o as THREE.Mesh).material ?? []].flat()[0] as THREE.Material | undefined;
      if (m && (m.transparent || (m as THREE.ShaderMaterial).isShaderMaterial)) hidden.push(o);
    });
    for (const o of [...hidden, ...real]) o.visible = false;
    shapes.uniforms.far!.value = s.dist * 2;
    const R = this.renderer,
      shadows = R.shadowMap.enabled;
    R.shadowMap.enabled = false;
    this.scene.overrideMaterial = shapes;
    R.setRenderTarget(this.shape);
    R.setClearColor('#000', 1);
    R.autoClear = true;
    R.render(this.scene, cam);
    if (real.length) {
      // Pictures of the real thing are marked, so that the press leaves them alone.
      const rest: THREE.Object3D[] = [],
        up = new Set(real);
      for (const o of real) {
        o.visible = true;
        o.traverseAncestors((x) => up.add(x));
      }
      this.scene.traverseVisible((o) => {
        if ((o as THREE.Mesh).isMesh && !up.has(o)) rest.push(o);
      });
      const layer = rest.map((o) => o.layers.mask);
      for (const o of rest) o.layers.mask = 0;
      shapes.uniforms.real!.value = 1;
      R.autoClear = false;
      R.render(this.scene, cam);
      R.autoClear = true;
      shapes.uniforms.real!.value = 0;
      rest.forEach((o, i) => {
        o.layers.mask = layer[i]!;
      });
    }
    this.scene.overrideMaterial = null;
    R.shadowMap.enabled = shadows;
    for (const o of hidden) o.visible = true;
  }
  private printed(light: Light, black: number, seed: number, w: number, h: number) {
    const u = press.uniforms,
      p = this.press;
    Object.entries({
      t: this.sum!.texture,
      g: this.shape!.texture,
      n: this.count,
      exposure: light.exposure,
      kind: p.kind,
      black,
      seed,
      many: Math.min(8, p.tones.length),
    }).forEach(([k, v]) => {
      u[k]!.value = v;
    });
    u.size!.value.set(w, h);
    for (const k of ['ink', 'paper', 'accent'] as const) u[k]!.value.set(p[k]).convertLinearToSRGB();
    for (const [i, c] of p.tones.slice(0, 8).entries()) (u.tones!.value[i] as THREE.Color).set(c).convertLinearToSRGB();
    this.pass(press, null);
  }
  /** Adds one drawn picture, for films on paper. */
  flatten(c: HTMLCanvasElement) {
    if (!this.paper || this.paper.image !== c) {
      this.paper?.dispose();
      this.paper = new THREE.CanvasTexture(c);
      this.paper.colorSpace = THREE.SRGBColorSpace;
      this.paper.generateMipmaps = false;
      this.paper.minFilter = THREE.LinearFilter;
    }
    this.paper.needsUpdate = true;
    this.count++;
    this.add.uniforms.t!.value = this.paper;
    this.pass(this.add, this.sum!, false);
  }
  develop(
    f: Finish,
    light: Light,
    black: number,
    frame: number,
    w: number,
    h: number,
    model = false,
    drawn = false,
    mid: { x: number; y: number; yaw: number } = { x: 0.5, y: 0.5, yaw: 0 },
  ) {
    if (this.press.kind && !drawn) return this.printed(light, black, frame % 97, w, h);
    const u = this.show.uniforms,
      b = this.blur.uniforms;
    b.t!.value = this.sum!.texture;
    b.n!.value = this.count / light.exposure;
    b.cut!.value = f.film ? (f.cut ?? 1.25) : 9;
    b.d!.value.set(2 / (w >> 2), 0);
    this.pass(this.blur, this.b1!);
    b.t!.value = this.b1!.texture;
    b.n!.value = 1;
    b.cut!.value = 0;
    b.d!.value.set(0, 2 / (h >> 2));
    this.pass(this.blur, this.b2!);
    Object.entries({
      t: this.sum!.texture,
      b: this.b2!.texture,
      n: this.count,
      black,
      seed: (frame % 97) * 1.7,
      aspect: w / h,
      exposure: light.exposure,
      grain: f.grain,
      vig: f.vignette,
      bloom: f.bloom,
      contrast: f.contrast,
      colour: f.colour,
      film: f.film ? 1 : 0,
      haze: light.haze,
      tilt: model ? 0.022 : 0,
      pool: drawn ? 0 : (light.pool ?? 0.6),
    }).forEach(([k, v]) => {
      u[k]!.value = v;
    });
    // The light falls off around the thing the camera looks at, and away from the lamp: an empty wall is never one flat colour.
    u.mid!.value.set(Math.min(0.85, Math.max(0.15, mid.x)), Math.min(0.8, Math.max(0.2, mid.y)));
    const d = towards(light.key.yaw - mid.yaw, light.key.pitch);
    u.from!.value.set(d.x, d.y * 0.6);
    u.lo!.value.set(f.shadows ?? '#808080').convertLinearToSRGB();
    u.hi!.value.set(f.lights ?? '#808080').convertLinearToSRGB();
    u.air!.value.set(light.rim.colour);
    this.pass(this.show, null);
  }
  /** A picture of one thing, `S` pixels square, see-through where nothing is. It stands in renderer.domElement until the next one. */
  cut(thing: THREE.Object3D, view: Full, floor: number, light: Light, n: number, S: number) {
    const wet = this.wet,
      kind = this.press.kind;
    this.wet = this.through = this.press.kind = 0;
    this.root.visible = this.room.visible = false;
    this.alone.visible = true;
    this.ground.position.y = floor;
    this.alone.add(thing);
    this.begin(S, S);
    this.expose(view, light, n, S, S);
    const u = this.clear.uniforms;
    u.t!.value = this.sum!.texture;
    u.n!.value = this.count;
    u.exposure!.value = light.exposure;
    this.pass(this.clear, null);
    thing.removeFromParent();
    this.alone.visible = false;
    this.root.visible = this.room.visible = true;
    this.through = 1;
    this.wet = wet;
    this.press.kind = kind;
  }
  /** Only the place of a page film has a window. */
  glazed = false;
  /** Where the light of the window falls. */
  pane = new THREE.Vector3();
  private panes?: THREE.Group;
  private window() {
    if (!this.panes) {
      const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
        bar = (w: number, h: number, x: number, y: number) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), m);
          b.position.set(x, y, 0);
          b.castShadow = true;
          // It stands in the way of the sun only, not of the sky.
          b.onBeforeShadow = (_r, _s, _c, from) => {
            if (from !== this.suns[0]!.shadow.camera) b.modelViewMatrix.makeScale(0, 0, 0);
          };
          return b;
        };
      this.panes = new THREE.Group();
      // Three panes wide, two high, 5.4 m by 3.8 m of light on the table, and wall around it.
      this.panes.add(
        bar(16, 6, 0, 4.9),
        bar(16, 6, 0, -4.9),
        bar(6, 4, 5.7, 0),
        bar(6, 4, -5.7, 0),
        bar(0.14, 4, 0.9, 0),
        bar(0.14, 4, -0.9, 0),
        bar(5.6, 0.11, 0, 0.35),
      );
      this.panes.rotation.set(-Math.PI / 2, 0, 0.42);
      this.scene.add(this.panes);
    }
    return this.panes;
  }
  /** Where a point of the room is in the picture, 1080 high. */
  projector(view: Full, W: number) {
    const s = stand(view, W / 1080),
      c = new THREE.PerspectiveCamera(s.fov, W / 1080, 0.01, 500);
    c.position.copy(s.eye);
    c.lookAt(s.look);
    c.updateMatrixWorld();
    return (p: THREE.Vector3) => {
      const q = p.clone().project(c);
      return { x: ((q.x + 1) * W) / 2, y: (1 - q.y) * 540, z: q.z };
    };
  }
  /** How much of a part of the picture (in pixels of the page) is taken by things with something printed on them. */
  lettered(view: Full, W: number): Cover {
    const s = stand(view, W / 1080),
      c = new THREE.PerspectiveCamera(s.fov, W / 1080, 0.01, 500),
      ray = new THREE.Raycaster();
    c.position.copy(s.eye);
    c.lookAt(s.look);
    c.updateMatrixWorld();
    // What is hidden now is not in the way, and what was printed on is found by its mark.
    const seen: THREE.Object3D[] = [];
    this.root.updateMatrixWorld(true);
    this.root.traverseVisible((o) => {
      if ((o as THREE.Mesh).isMesh) seen.push(o);
    });
    // The table, the floor and the walls are the place. Everything smaller is a thing.
    const box = new THREE.Box3(),
      size = new THREE.Vector3(),
      kinds = new Map<THREE.Object3D, 'place' | 'flat' | 'high'>(),
      kind = (o: THREE.Object3D) => {
        let k = kinds.get(o);
        if (!k) {
          box.setFromObject(o).getSize(size);
          k = Math.max(size.x, size.y, size.z) > 6 ? 'place' : size.y > 0.14 ? 'high' : 'flat';
          kinds.set(o, k);
        }
        return k;
      };
    return (b, what) => {
      // Whether there is any thing at all needs a closer look: a slip of paper is narrow.
      const [wide, high] = what === 'any' ? [16, 9] : [9, 3];
      let n = 0;
      for (let i = 0; i < wide * high; i++) {
        const x = b.x + (b.w * ((i % wide) + 0.5)) / wide,
          y = b.y + (b.h * (Math.floor(i / wide) + 0.5)) / high;
        ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - y / 540), c);
        const hit = ray.intersectObjects(seen, false)[0]?.object;
        if (hit && (what === 'printed' ? hit.userData.printed : what === 'high' ? !hit.userData.printed && kind(hit) === 'high' : kind(hit) !== 'place')) n++;
      }
      return n / (wide * high);
    };
  }
}
