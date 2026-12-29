// The lit room, drawn by hand. The light, the shadows and the depth are those of the solid world;
// how they come on the paper is a matter of the press: lines, pen, flat inks or dots.
import * as THREE from 'three';

export const PRESSES: Record<string, number> = { film: 0, engraving: 1, pen: 2, spot: 3, halftone: 4 };

/** Which way every surface faces, and how far it is. Lines are found where one of them jumps. */
export const shapes = new THREE.ShaderMaterial({
  uniforms: { far: { value: 10 }, real: { value: 0 } },
  vertexShader: `varying vec3 n;varying float z;void main(){vec4 p=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;m=mat3(instanceMatrix)*m;
#endif
p=modelViewMatrix*p;n=normalMatrix*m;z=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:
    'uniform float far,real;varying vec3 n;varying float z;void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;gl_FragColor=vec4(m*(1.+real),z/far);}',
  side: THREE.DoubleSide,
});

export const press = new THREE.ShaderMaterial({
  uniforms: {
    t: { value: null },
    g: { value: null },
    n: { value: 1 },
    exposure: { value: 1 },
    kind: { value: 1 },
    black: { value: 0 },
    seed: { value: 0 },
    size: { value: new THREE.Vector2() },
    ink: { value: new THREE.Color() },
    paper: { value: new THREE.Color() },
    accent: { value: new THREE.Color() },
    tones: { value: Array.from({ length: 8 }, () => new THREE.Color()) },
    many: { value: 0 },
  },
  depthTest: false,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D t,g;uniform float n,exposure,black,seed;uniform int kind,many;uniform vec2 size;uniform vec3 ink,paper,accent,tones[8];varying vec2 u;
  const vec3 L=vec3(.2126,.7152,.0722);
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.3+no(p*4.3+3.)*.15;}
  vec3 at(vec2 p){vec3 c=texture2D(t,p).rgb/n*exposure*.72;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
  vec3 soft(vec2 p,float r){vec3 s=at(p)*2.;for(int i=0;i<8;i++){float a=float(i)*.7854;s+=at(p+vec2(cos(a),sin(a))*r/size*size.y/1080.);}return s/10.;}
  // Outlines: how much the depth and the facing change across a line of the pen.
  float line(vec2 p,float w){vec2 e=w/size*size.y/1080.;vec4 a=texture2D(g,p+e*vec2(-1,-1)),b=texture2D(g,p+e*vec2(1,1)),c=texture2D(g,p+e*vec2(1,-1)),d=texture2D(g,p+e*vec2(-1,1)),m=texture2D(g,p);
    float z=(abs(a.w+b.w-2.*m.w)+abs(c.w+d.w-2.*m.w))/max(m.w,.02),k=length(a.xyz-b.xyz)+length(c.xyz-d.xyz);return max(smoothstep(.012,.035,z),smoothstep(.55,1.1,k));}
  // A stroke of width w (0 to 1 of its place), with an edge as sharp as the picture allows.
  float stroke(float x,float w){float f=max(fwidth(x),.001);return 1.-smoothstep(w*.5-f*.7,w*.5+f*.7,abs(fract(x)-.5));}
  float dots(vec2 p,float a,float every,float cover){float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*p/every,f=fract(q)-.5;float r=sqrt(clamp(cover,0.,1.)/3.1416)*1.12,w=max(length(fwidth(q)),.001);return 1.-smoothstep(r-w*.6,r+w*.6,length(f));}
  vec3 near(vec3 c,float push){float best=9.,next=9.;vec3 a=paper,b=paper;for(int i=0;i<many;i++){vec3 d=c-tones[i];float l=dot(d,L*vec3(1.,1.,1.));float e=dot(d,d)+l*l*1.6;if(e<best){next=best;b=a;best=e;a=tones[i];}else if(e<next){next=e;b=tones[i];}}return push<sqrt(best)/(sqrt(best)+sqrt(next)+1e-5)?b:a;}
  float like(vec3 c,vec3 to){float a=length(c-dot(c,L)),b=length(to-dot(to,L));if(b<.08||a<.09)return 0.;return smoothstep(.86,.95,dot((c-dot(c,L))/a,(to-dot(to,L))/b));}
  void main(){
    vec2 p=u*vec2(size.x/size.y,1.)*1080.;                       // the paper, 1080 high
    float dark=step(dot(paper,L),dot(ink,L)),grain=h(floor(p*size.y/1080.)),fib=fb(p*.018)-.5;
    vec3 c=at(u),s=soft(u,7.);float T=dot(s,L),fine=dot(c,L)-T,shade=mix(1.-T,T,dark);
    // Small printed things (letters, marks) are not shaded, they are drawn.
    float mark=smoothstep(.07,.16,mix(-fine,fine,dark)),o=line(u,1.5);vec3 q=paper;
    if(kind==1){
      vec3 m=texture2D(g,u).xyz;float w=clamp((shade-.12)*1.15,0.,.93)+fib*.12;
      float a=dot(p,vec2(sin(.14),cos(.14)))/8.6+m.y*1.7+m.x*.9+fib*.8,k=stroke(a,w)*step(.05,w);
      float x=dot(p,vec2(sin(1.1),cos(1.1)))/8.6+m.x*1.4;k=max(k,stroke(x,(shade-.6)*1.3)*step(.62,shade));
      k=max(k,max(o*.95,mark));q=mix(paper,mix(ink,accent,like(s,accent)*.95),k);
    }else if(kind==2){
      vec2 wob=vec2(no(p*.03),no(p*.03+40.))*3.6-1.8;vec2 v=u+wob/vec2(1080.*size.x/size.y,1080.);
      vec3 f=soft(v,11.);float l=dot(f,L),lv=floor(l*3.2+.5+fib*.05)/3.2;vec3 tint=f/max(l,.02);
      q=clamp(mix(vec3(1.),tint,.95)*mix(.62,1.03,clamp(lv,0.,1.)),0.,1.);
      if(dark>.5){ // chalk on a board: the board stays bare, and the light is what is drawn
        float sat=smoothstep(.12,.4,length(f-l));q=paper+(tint*.5-paper)*(.1+.42*sat)*smoothstep(.08,.6,l)*(.8+.2*lv);
        float d=stroke((p.x+p.y+wob.x*2.)/11.,.24)*smoothstep(.5,.56,l)+stroke((p.x-p.y+wob.y*2.)/11.,.24)*smoothstep(.68,.74,l);
        float dust=.55+.45*fb(p*.6);q=mix(q,mix(ink,tint,.35*sat),clamp(d,0.,1.)*.5*dust);q=mix(q,ink,max(line(v,2.3),mark)*(.72+.28*fb(p*.5)*1.6));
      }else{q=mix(q,paper,.3*(1.-smoothstep(.1,.3,length(f-l))));
      float d=stroke((p.x+p.y+wob.x*2.)/11.,.2)*step(l,.36)+stroke((p.x-p.y+wob.y*2.)/11.,.2)*step(l,.2)+stroke((p.y+wob.y*2.)/9.,.22)*step(l,.1);
      q=mix(q,ink,clamp(d,0.,1.)*.85);q=mix(q,ink,max(line(v,2.3),mark*(1.-smoothstep(.1,.25,length(c-dot(c,L))))));}
    }else if(kind==3){
      float push=h(floor(p/1.6))*.75+fb(p*.35)*.25;vec3 f=soft(u,5.);q=near(f,push);
      vec3 f2=soft(u+vec2(2.2,-1.4)/vec2(1080.*size.x/size.y,1080.),5.);q=mix(q,q*near(f2,push),.22*(1.-dark));
      q=mix(q,near(c,.99),mark);q=mix(q,paper,.16*smoothstep(.2,.45,fb(p*.5+90.)-.25));
    }else{
      vec3 f=soft(u,9.);float l=dot(f,L),sat=length(f-l);vec3 flat_=mix(paper,near(f,.99),smoothstep(.06,.16,sat));
      float k=dots(p,.262,8.5,clamp((mix(1.-l,l,dark)-.08)*1.08,0.,1.));q=mix(flat_,ink,k*.96);q=mix(q,ink,max(o*.8,mark));
    }
    // A picture of the real thing is pasted in as it is. Nobody can check what was drawn over.
    q=mix(q,c,smoothstep(1.6,1.9,length(texture2D(g,u).xyz)));
    q+=(h(p+seed)-.5)*.022+fib*.03;
    gl_FragColor=vec4(clamp(q,0.,1.)*(1.-black),1.);}`,
});
