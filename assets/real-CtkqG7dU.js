import{B as F}from"./moods-BduLFXc2.js";import{l as R,B as j}from"./layout-DddpZL_S.js";import{o as A,d as z}from"./look-pNecPIVC.js";import{N as M}from"./night-CsK3Sqht.js";import{a as f,V as u,M as k,b as N,R as P,T as E,B as D}from"./RawShaderMaterial-CraJVzna.js";import{V as p,O as T,a as O,C as Y,G as C,D as K,r as U,c as V,L as _}from"./Object3D-CDZly2o2.js";const G=`
precision highp float;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform vec4 size; uniform vec2 turn, arm; uniform float scale;
#ifdef BENDS
uniform vec3 reach;
#endif
in vec2 corner;
out vec2 vP; out float vZ, vX;
void main() {
  /* On the card itself, in its own units: 0, 0 is the place it's put down by, and up is along the arm. */
  float wide = 1. + arm.x * arm.y;
  vP = vec2(mix(-size.z, size.x - size.z, .5 + (corner.x - .5) * wide), mix(size.w - size.y, size.w + arm.x, corner.y));
  #ifdef BENDS
  /* Bent, its hand isn't under its arm any more. So down there the card goes as far as the hand does. */
  vP = vec2(mix(mix(reach.x, reach.y, corner.x), vP.x, corner.y), mix(reach.z, vP.y, corner.y));
  #endif
  vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vZ = c.z;
  c.xy += vec2(vP.x * turn.x - vP.y * turn.y, vP.x * turn.y + vP.y * turn.x) * scale; vX = c.x;
  gl_Position = projectionMatrix * c;
}`,I=`
precision highp float;
uniform sampler2D day, night, deep;
uniform mat4 projectionMatrix;
uniform vec4 size, one, two, last, more; uniform vec3 depth; uniform vec2 arm, has, within; uniform float between, scale, there, dusk;
in vec2 vP; in float vZ, vX;
out vec4 colour;
bool rest; float fine;
/* How small it's drawn is worked out once, from the card: where one picture goes on into another there's a jump, and the graphics card would take that for something tiny. */
vec4 cell(sampler2D t, vec4 c, vec2 u) { return textureLod(t, c.xy + c.zw * u, log2(max(fine * abs(c.w) * float(textureSize(t, 0).y), 1e-3)) - .5); }
vec4 pic(sampler2D t, vec2 u) { if (rest) return cell(t, last, u); vec4 a = cell(t, one, u); return between > 0. ? mix(a, cell(t, two, u), between) : a; }
#ifdef BENDS
/* Where along the arm, over how much of it, and how far it's bent there. */
uniform vec3 bends[BENDS];
/* Which dot of the straight arm is here now. Each bend is a piece of a circle. This side of it nothing has moved, and past it everything's turned. */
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
  /* Past the edge it goes back and forth over the same bit of sleeve, and gets a little wider as it goes. */
  if (over > 0.) { x = more.y + (x - more.y) / (1. + arm.y * over); float m = mod(over, 2. * more.x); y = more.x > 0. ? min(m, 2. * more.x - m) : 0.; }
  vec2 u = vec2(x, y) / size.xy;
  if (u.x < 0. || u.x > 1.) discard;
  /* Whichever of the two is wanted, as far as it has come in. */
  float k = has.x >= has.y ? dusk * has.y : 1. - (1. - dusk) * has.x;
  vec4 c = vec4(0.);
  if (k < 1. && has.x > 0.) c += pic(day, u) * (1. - k) * vec4(vec3(1. - .72 * max(dusk - k, 0.)), 1.);
  if (k > 0. && has.y > 0.) c += pic(night, u) * k;
  c *= there * max(has.x, has.y) * (1. - smoothstep(within.x, within.y, abs(vX)));
  /* The rest of the arm's on the same sheet, end to end with these, and the last row of it would show as a hairline past the fingers. */
  if (more.z >= 0. && !rest) c *= 1. - smoothstep(.975, .99, u.y);
  if (c.a < .003) discard;
  colour = c;
  float z = vZ + (depth.x > 0. ? mix(depth.z, depth.y, pic(deep, u).g) * scale : 0.);
  gl_FragDepth = .5 - .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / z;
}`,W=`
precision highp float;
uniform mat4 viewMatrix, projectionMatrix; uniform vec4 a, b;
in vec2 corner; out vec2 vP;
const vec3 KEY = vec3(-.302, .889, .343);
void main() {
  vec2 p = a.xz - KEY.xz / KEY.y * a.y, q = b.xz - KEY.xz / KEY.y * b.y; float r = a.w * 1.3 + .62 * a.y + .1, s = a.w * 1.3 + .62 * b.y + .1;
  vec2 lo = min(p - r, q - s), hi = max(p + r, q + s); vP = mix(lo, hi, corner);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, 0., vP.y, 1.);
}`,X=`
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
}`,w=new Map,Z=r=>{let e=w.get(r);return e||(e=fetch(r).then(t=>{if(!t.ok)throw new Error(`${r}: ${t.status}`);return t.blob()}),e.catch(()=>w.delete(r)),w.set(r,e)),e};async function S(r){const e=await Z(r);let t;try{const s=await createImageBitmap(e,{premultiplyAlpha:"premultiply",colorSpaceConversion:"none"});t=new E(s),t.onUpdate=()=>s.close()}catch{const s=new Image,i=URL.createObjectURL(e);s.src=i,await s.decode(),t=new E(s),t.premultiplyAlpha=!0,t.onUpdate=()=>URL.revokeObjectURL(i)}return t.flipY=!1,t.colorSpace=U,t.minFilter=V,t.magFilter=_,t.needsUpdate=!0,t}const x=()=>({value:null});class q{day=x();night=x();deep=x();has={value:new f};up=0;came=[0,0];going=[null,null];missed=!1;known=!1;wrong=0;again;s;constructor(e){this.s=e,A(()=>{this.up&&this.fetch()})}fetch(){const e=z()?1:0,t=e?this.night:this.day,s=this.deep;return t.value?Promise.resolve():this.going[e]??=Promise.all([S(e?this.s.night:this.s.day),this.s.deep&&!s.value?S(this.s.deep):null]).then(([i,a])=>{a&&(s.value?a.dispose():s.value=a),t.value=i,this.known=!0,this.going[e]=null,this.wrong=0,this.came[e]=this.missed?performance.now():-1e9,this.missed=!1,dispatchEvent(new Event("scroll")),setTimeout(()=>dispatchEvent(new Event("scroll")),340)},i=>{this.going[e]=null,console.error("A hand didn’t load.",i),clearTimeout(this.again),this.again=setTimeout(()=>{this.up&&this.fetch()},1e3*2**Math.min(3,this.wrong++))})}get here(){return!!(this.day.value||this.night.value)}look(){const e=performance.now(),t=(s,i)=>i?Math.min(1,Math.max(0,(e-this.came[s])/300)):0;this.has.value.set(t(0,this.day.value),t(1,this.night.value)),(z()?this.night:this.day).value||(this.missed=!0)}rest(){setTimeout(()=>{this.up||this.drop()},5e3)}drop(){for(const e of[this.day,this.night,this.deep])e.value?.dispose(),e.value=null}}const B=new Map,H=r=>{let e=B.get(r);return e||B.set(r,e=new q(r)),e},v=new N;v.setAttribute("corner",new D(new Float32Array([0,0,1,0,1,1,0,1]),2));v.setIndex([0,1,2,0,2,3]);v.setAttribute("position",new D(new Float32Array(12),3));const L={glslVersion:C,transparent:!0,premultipliedAlpha:!0,blending:Y,blendSrc:O,blendDst:T,depthWrite:!1};class ae{mesh;shade;at;turn=0;size=1;frame=0;there=1;arm=4;within=new f(1e4,2e4);bent;sheet;pics;u;rod={a:{value:new u(0,0,0,0)},b:{value:new u},dusk:M,fades:{value:0}};constructor(e){this.sheet=e;const t=this.pics=H(e),s=e.bends??[];this.bent=s.map(()=>0),this.u={day:t.day,night:t.night,deep:t.deep,has:t.has,dusk:M,size:{value:new u(e.wide,e.high,e.x,e.y)},depth:{value:new p(e.deep?1:0,e.near??0,e.far??0)},more:{value:new u(e.again??0,e.mid??e.x,e.rest??-1,0)},arm:{value:new f(4,e.grows??0)},within:{value:this.within},turn:{value:new f(1,0)},one:{value:new u},two:{value:new u},last:{value:new u},between:{value:0},scale:{value:1},there:{value:1},reach:{value:new p},bends:{value:s.map(([i,a])=>new p(i,a,0))}},this.mesh=new k(v,new P({...L,vertexShader:G,fragmentShader:I,uniforms:this.u,defines:s.length?{BENDS:s.length}:{}})),this.mesh.frustumCulled=!1,this.at=this.mesh.position,this.mesh.onBeforeRender=(i,a,n)=>this.dress(i,n),e.rest!==void 0&&this.cell(e.many,this.u.last.value),this.shade=new k(v,new P({...L,vertexShader:W,fragmentShader:X,uniforms:this.rod,side:K,depthTest:!1})),this.shade.frustumCulled=!1,this.shade.renderOrder=-3,this.shade.visible=!1}fetch(){return this.pics.fetch()}get here(){return this.pics.here}get late(){return!this.pics.known}join(e){e.add(this.shade,this.mesh),this.up||(this.up=!0,this.pics.up++),this.fetch()}part(){this.mesh.removeFromParent(),this.shade.removeFromParent(),this.shade.visible=!1,this.up&&(this.up=!1,--this.pics.up||this.pics.rest())}up=!1;spot(e,t,s=0){[e,t]=this.bend(e,t);const i=Math.cos(this.turn)*this.size,a=Math.sin(this.turn)*this.size,n=this.at;return[n.x+e*i-t*a,n.y+e*a+t*i,n.z+s*this.size]}bend(e,t){const s=this.sheet.bends??[];for(let i=s.length-1;i>=0;i--){const a=this.bent[i],[n,o]=s[i],c=n+o/2-t;if(Math.abs(a)<.001||c<=0)continue;const h=o/a,m=a*Math.min(1,c/o),d=Math.cos(m),g=Math.sin(m),y=e-h,b=Math.max(0,c-o);e=h+y*d+b*g,t=n+o/2+y*g-b*d}return[e,t]}reach(e){const t=this.sheet,s=t.bends,i=Math.max(0,this.arm),a=t.y+i,n=t.wide/2*(1+i*(t.grows??0)),o=t.wide/2-t.x,c=[];e.set(1e3,-1e3,1e3);for(const h of[t.y-t.high,(t.y-t.high)/2,0,s[0][0]-s[0][1]/2,s[0][0],s[0][0]+s[0][1]/2])for(const m of[-t.x,t.wide-t.x])c.push(this.bend(m,h));for(const h of c)e.z=Math.min(e.z,h[1]-.02);for(const[h,m]of c){const d=(m-e.z)/(a-e.z);e.x=Math.min(e.x,(h-(o-n)*d)/(1-d)),e.y=Math.max(e.y,(h-(o+n)*d)/(1-d))}}throws(e,t,s,i=1,a=0){this.rod.fades.value=a,this.rod.a.value.set(e[0],e[1],e[2],s),this.rod.b.value.set(t[0],t[1],t[2],i),this.shade.visible=i>.003}dress(e,t){const s=this.u,i=this.sheet,a=Math.min(i.many-1,Math.max(0,this.frame)),n=Math.min(i.many-1,Math.floor(a+.001)),o=a-n;this.pics.look(),this.cell(n,s.one.value),s.between.value=n+1>=i.many?0:i.bends?+(o>.5):$((o-.32)/.36),s.between.value&&this.cell(n+1,s.two.value),s.turn.value.set(Math.cos(this.turn),Math.sin(this.turn)),s.scale.value=this.size,s.there.value=this.there,s.arm.value.x=Math.max(0,this.arm),this.bent.forEach((c,h)=>{s.bends.value[h].z=c}),i.bends&&this.reach(s.reach.value),this.mesh.material.uniformsNeedUpdate=!0}cell(e,t){const s=this.sheet,i=s.many+(s.rest===void 0?0:1)>s.across,a=1/s.across,n=i?.5:1;e<s.across?t.set(e*a,0,a,n):t.set(1-(e-s.across)*a,1,-a,-n)}}const $=r=>(r=r<0?0:r>1?1:r,r*r*(3-2*r)),l=(R.blocks+j.ball*2)*4;function re(r,e,t,s){const i=r.rig.row,a=r.z-F.z;i[l]=e[0]-r.x,i[l+1]=e[1],i[l+2]=e[2]-a,i[l+3]=s,i[l+4]=t[0]-r.x,i[l+5]=t[1],i[l+6]=t[2]-a,i[l+7]=4}export{ae as R,re as t};
