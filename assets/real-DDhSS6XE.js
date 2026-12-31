import{B as N}from"./moods-BduLFXc2.js";import{l as Y,B as C}from"./layout-DddpZL_S.js";import{o as K,d as P}from"./look-pNecPIVC.js";import{N as E}from"./night-CsK3Sqht.js";import{h as m,V as S,O,a as U,C as V,G as _,D as T,s as G,c as I,L as X}from"./Object3D-Xf-46B0-.js";import{V as c,M as B,a as Z,R as L,T as F,B as j}from"./RawShaderMaterial-B2f154uM.js";const q=`
precision highp float;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform vec4 size; uniform vec2 turn, arm; uniform float scale;
in vec2 corner;
out vec2 vP; out float vZ, vX;
void main() {
  float wide = 1. + arm.x * arm.y;
  vP = vec2(mix(-size.z, size.x - size.z, .5 + (corner.x - .5) * wide), mix(size.w - size.y, size.w + arm.x, corner.y));
  #ifdef BENDS
  vP += vec2((corner.x - .5) * .6, (corner.y - 1.) * .06);
  #endif
  vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vZ = c.z;
  c.xy += vec2(vP.x * turn.x - vP.y * turn.y, vP.x * turn.y + vP.y * turn.x) * scale; vX = c.x;
  gl_Position = projectionMatrix * c;
}`,$=`
precision highp float;
uniform sampler2D day, night, deep;
uniform mat4 projectionMatrix;
uniform vec4 size, one, two, last, more; uniform vec3 depth; uniform vec2 arm, has, within; uniform float between, scale, there, dusk;
in vec2 vP; in float vZ, vX;
out vec4 colour;
bool rest; float fine;
vec4 cell(sampler2D t, vec4 c, vec2 u) { return textureLod(t, c.xy + c.zw * u, log2(max(fine * abs(c.w) * float(textureSize(t, 0).y), 1e-3)) - .5); }
vec4 pic(sampler2D t, vec2 u) { if (rest) return cell(t, last, u); vec4 a = cell(t, one, u); return between > 0. ? mix(a, cell(t, two, u), between) : a; }
#ifdef BENDS
uniform vec3 bends[BENDS];
vec2 straight(vec2 p) {
  for (int i = 0; i < BENDS; i++) {
    float a = bends[i].z, l = bends[i].y, r = l / a, s = sign(a); if (abs(a) < 1e-3) continue;
    vec2 d = p - vec2(r, bends[i].x + .5 * l); float t = atan(-s * d.y, -s * d.x) * r;
    if (t > l) p = vec2(d.x * cos(a) + d.y * sin(a) + r, d.y * cos(a) - d.x * sin(a) + bends[i].x - .5 * l); else if (t > 0.) p = vec2(r - s * length(d), bends[i].x + .5 * l - t);
  }
  return p;
}
#else
#define straight(p) p
#endif
void main() {
  vec2 p = straight(vP); float over = max(p.y - size.w, 0.), x = p.x + size.z, y = size.w - p.y;
  fine = max(length(dFdx(vP)), length(dFdy(vP))) / size.y; rest = more.z >= 0. && over > 0.;
  if (rest) { y = size.y - more.z - over; over = max(-y, 0.); }
  if (over > 0.) { x = more.y + (x - more.y) / (1. + arm.y * over); float m = mod(over, 2. * more.x); y = more.x > 0. ? min(m, 2. * more.x - m) : 0.; }
  vec2 u = vec2(x, y) / size.xy;
  if (u.x < 0. || u.x > 1.) discard;
  float k = has.x >= has.y ? dusk * has.y : 1. - (1. - dusk) * has.x;
  vec4 c = vec4(0.);
  if (k < 1. && has.x > 0.) c += pic(day, u) * (1. - k) * vec4(vec3(1. - .72 * max(dusk - k, 0.)), 1.);
  if (k > 0. && has.y > 0.) c += pic(night, u) * k;
  c *= there * max(has.x, has.y) * (1. - smoothstep(within.x, within.y, abs(vX)));
  if (more.z >= 0. && !rest) c *= 1. - smoothstep(.975, .99, u.y);
  if (c.a < .003) discard;
  colour = c;
  float z = vZ + (depth.x > 0. ? mix(depth.z, depth.y, pic(deep, u).g) * scale : 0.);
  gl_FragDepth = .5 - .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / z;
}`,H=`
precision highp float;
uniform mat4 viewMatrix, projectionMatrix; uniform vec4 a, b;
in vec2 corner; out vec2 vP;
const vec3 KEY = vec3(-.302, .889, .343);
void main() {
  vec2 p = a.xz - KEY.xz / KEY.y * a.y, q = b.xz - KEY.xz / KEY.y * b.y; float r = a.w * 1.3 + .62 * a.y + .1, s = a.w * 1.3 + .62 * b.y + .1;
  vec2 lo = min(p - r, q - s), hi = max(p + r, q + s); vP = mix(lo, hi, corner);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, 0., vP.y, 1.);
}`,W=`
precision highp float;
uniform vec4 a, b; uniform float dusk, fades;
in vec2 vP; out vec4 colour;
const vec3 KEY = vec3(-.302, .889, .343);
float covers(vec3 p, vec3 k, float a, vec3 c, vec3 e, float r) {
  vec3 w = p - c; float b = dot(k, e), ee = dot(e, e), across = max(ee - b * b, 0.), s = across > 1e-6 ? clamp((dot(e, w) - b * dot(k, w)) / across, 0., 1.) : (b < 0. ? 1. : 0.);
  vec3 v = c + e * s - p; float t = dot(v, k), R = max(t, 0.) * a + 1e-4, d = length(v - k * t), f = min(1., 1.27 * r / R) * min(1., (sqrt(across) + 2. * r) / (2. * R));
  return f * (1. - smoothstep(abs(r - R), r + R, d)) * smoothstep(-r, r * .4, t) * (1. - fades * smoothstep(0., 1., s));
}
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
void main() {
  vec3 c = 1. - .93 * covers(vec3(vP.x, 0., vP.y), KEY, .435, a.xyz, b.xyz - a.xyz, a.w) * b.w * vec3(1., .985, .965);
  c = clamp(1.055 * pow(c, vec3(1. / 2.4)) - .055 + grain(gl_FragCoord.xy) / 255., 0., 1.); float m = min(c.r, min(c.g, c.b));
  colour = vec4(c - m, 1. - m) * (1. - dusk);
}`,p=new Map,J=a=>{let e=p.get(a);return e||(e=fetch(a).then(t=>{if(!t.ok)throw new Error(`${a}: ${t.status}`);return t.blob()}),e.catch(()=>p.delete(a)),p.set(a,e)),e};async function R(a){const e=await J(a);let t;try{const s=await createImageBitmap(e,{premultiplyAlpha:"premultiply",colorSpaceConversion:"none"});t=new F(s),t.onUpdate=()=>s.close()}catch{const s=new Image,i=URL.createObjectURL(e);s.src=i,await s.decode(),t=new F(s),t.premultiplyAlpha=!0,t.onUpdate=()=>URL.revokeObjectURL(i)}return t.flipY=!1,t.colorSpace=G,t.minFilter=I,t.magFilter=X,t.needsUpdate=!0,t}const x=()=>({value:null});class Q{day=x();night=x();deep=x();has={value:new m};up=0;came=[0,0];going=[null,null];missed=!1;wrong=-1e9;s;constructor(e){this.s=e,K(()=>{this.up&&this.fetch()})}fetch(){const e=P()?1:0,t=e?this.night:this.day,s=this.deep;return t.value?Promise.resolve():this.going[e]??=Promise.all([R(e?this.s.night:this.s.day),this.s.deep&&!s.value?R(this.s.deep):null]).then(([i,r])=>{r&&(s.value?r.dispose():s.value=r),t.value=i,this.going[e]=null,this.came[e]=this.missed?performance.now():-1e9,this.missed=!1,dispatchEvent(new Event("scroll")),setTimeout(()=>dispatchEvent(new Event("scroll")),340)},i=>{this.going[e]=null,this.wrong=performance.now(),console.error("A hand didn’t load.",i)})}get here(){return!!(this.day.value||this.night.value)}look(){const e=performance.now(),t=(s,i)=>i?Math.min(1,Math.max(0,(e-this.came[s])/300)):0;this.has.value.set(t(0,this.day.value),t(1,this.night.value)),(P()?this.night:this.day).value||(this.missed=!0,this.up&&e-this.wrong>5e3&&this.fetch())}rest(){setTimeout(()=>{this.up||this.drop()},5e3)}drop(){for(const e of[this.day,this.night,this.deep])e.value?.dispose(),e.value=null}}const D=new Map,ee=a=>{let e=D.get(a);return e||D.set(a,e=new Q(a)),e},d=new Z;d.setAttribute("corner",new j(new Float32Array([0,0,1,0,1,1,0,1]),2));d.setIndex([0,1,2,0,2,3]);d.setAttribute("position",new j(new Float32Array(12),3));const A={glslVersion:_,transparent:!0,premultipliedAlpha:!0,blending:V,blendSrc:U,blendDst:O,depthWrite:!1};class ce{mesh;shade;at;turn=0;size=1;frame=0;there=1;arm=4;within=new m(1e4,2e4);bent;sheet;pics;u;rod={a:{value:new c(0,0,0,0)},b:{value:new c},dusk:E,fades:{value:0}};constructor(e){this.sheet=e;const t=this.pics=ee(e),s=e.bends??[];this.bent=s.map(()=>0),this.u={day:t.day,night:t.night,deep:t.deep,has:t.has,dusk:E,size:{value:new c(e.wide,e.high,e.x,e.y)},depth:{value:new S(e.deep?1:0,e.near??0,e.far??0)},more:{value:new c(e.again??0,e.mid??e.x,e.rest??-1,0)},arm:{value:new m(4,e.grows??0)},within:{value:this.within},turn:{value:new m(1,0)},one:{value:new c},two:{value:new c},last:{value:new c},between:{value:0},scale:{value:1},there:{value:1},bends:{value:s.map(([i,r])=>new S(i,r,0))}},this.mesh=new B(d,new L({...A,vertexShader:q,fragmentShader:$,uniforms:this.u,defines:s.length?{BENDS:s.length}:{}})),this.mesh.frustumCulled=!1,this.at=this.mesh.position,this.mesh.onBeforeRender=(i,r,o)=>this.dress(i,o),e.rest!==void 0&&this.cell(e.many,this.u.last.value),this.shade=new B(d,new L({...A,vertexShader:H,fragmentShader:W,uniforms:this.rod,side:T,depthTest:!1})),this.shade.frustumCulled=!1,this.shade.renderOrder=-3,this.shade.visible=!1}fetch(){return this.pics.fetch()}get here(){return this.pics.here}join(e){e.add(this.shade,this.mesh),this.up||(this.up=!0,this.pics.up++),this.fetch()}part(){this.mesh.removeFromParent(),this.shade.removeFromParent(),this.shade.visible=!1,this.up&&(this.up=!1,--this.pics.up||this.pics.rest())}up=!1;spot(e,t,s=0){const i=this.sheet.bends??[];for(let h=i.length-1;h>=0;h--){const u=this.bent[h],[w,v]=i[h],f=w+v/2-t;if(Math.abs(u)<.001||f<=0)continue;const y=v/u,g=u*Math.min(1,f/v),b=Math.cos(g),z=Math.sin(g),M=e-y,k=Math.max(0,f-v);e=y+M*b+k*z,t=w+v/2+M*z-k*b}const r=Math.cos(this.turn)*this.size,o=Math.sin(this.turn)*this.size,l=this.at;return[l.x+e*r-t*o,l.y+e*o+t*r,l.z+s*this.size]}throws(e,t,s,i=1,r=0){this.rod.fades.value=r,this.rod.a.value.set(e[0],e[1],e[2],s),this.rod.b.value.set(t[0],t[1],t[2],i),this.shade.visible=i>.003}dress(e,t){const s=this.u,i=this.sheet,r=Math.min(i.many-1,Math.max(0,this.frame)),o=Math.min(i.many-1,Math.floor(r+.001)),l=r-o;this.pics.look(),this.cell(o,s.one.value),s.between.value=o+1<i.many?te((l-.32)/.36):0,s.between.value&&this.cell(o+1,s.two.value),s.turn.value.set(Math.cos(this.turn),Math.sin(this.turn)),s.scale.value=this.size,s.there.value=this.there,s.arm.value.x=Math.max(0,this.arm),this.bent.forEach((h,u)=>{s.bends.value[u].z=h}),this.mesh.material.uniformsNeedUpdate=!0}cell(e,t){const s=this.sheet,i=s.many+(s.rest===void 0?0:1)>s.across,r=1/s.across,o=i?.5:1;e<s.across?t.set(e*r,0,r,o):t.set(1-(e-s.across)*r,1,-r,-o)}}const te=a=>(a=a<0?0:a>1?1:a,a*a*(3-2*a)),n=(Y.blocks+C.ball*2)*4;function he(a,e,t,s){const i=a.rig.row,r=a.z-N.z;i[n]=e[0]-a.x,i[n+1]=e[1],i[n+2]=e[2]-r,i[n+3]=s,i[n+4]=t[0]-a.x,i[n+5]=t[1],i[n+6]=t[2]-r,i[n+7]=4}export{ce as R,he as t};
