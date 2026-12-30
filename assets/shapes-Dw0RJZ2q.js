import{b as S,a as Y,H as J,C as Ye,E as Oe,D as Ze,L as ue,B as Ie,W as He,A as et,q as tt,N as ke,T as ne}from"./moods-CYOppKeJ.js";import{l as w,B as H,R as ot,S as Fe,N as at}from"./layout-C97IWPlM.js";import{a as me,V as Te,i as Be,c as st,e as it}from"./three.module-ijP34pLv.js";const ie=3,le=48,ae=w.food*4,nt=[0,.33,.12];function At(e,o,t,s,d,c){e[ae]=o,e[ae+1]=t,e[ae+2]=s,e[ae+3]=d,e[ae+4]=c[0],e[ae+5]=c[1],e[ae+6]=c[2]}const se=e=>Number.isInteger(e)?e+".":String(e),rt=(e,o)=>`vec3(dot(T(${e*4}), vec4(${o.map(se).join(", ")}, 1.)), dot(T(${e*4+1}), vec4(${o.map(se).join(", ")}, 1.)), dot(T(${e*4+2}), vec4(${o.map(se).join(", ")}, 1.)))`,lt=`
/*
 * Colored light on something that's already as bright as it goes. Nothing on a white page can get any brighter, so the camera does what cameras do: it turns down until
 * it fits, and what's left is the color.
 */
vec3 fits(vec3 c) { return c / max(1., max(c.r, max(c.g, c.b))); }
#ifdef LIT
uniform vec4 balls[${ie}], swallowed, dream[${le/2}], dreaming;
uniform vec3 hues[${ie}], gulp, dreamt;
uniform sampler2D prints, rubbed;
uniform vec4 marks[3];
uniform vec2 fade, dirty;
/*
 * What's on its glass at g: x is how much grease, y is its own breath. Rubbing pushes some of it aside, so there's a little more along both edges of where a finger went. The
 * prints that turned up later are cut out of the bottom of the same picture. dx and dy are how far a pixel is, so a ridge that's too thin to see turns gray instead of shimmering.
 */
vec2 grime(vec2 g, vec2 dx, vec2 dy) {
  if (dirty.x <= .001) return vec2(0.);
  const vec2 big = vec2(${se(Y.w)}, ${se(Y.h)}); vec2 uv = g / big + .5; if (uv != clamp(uv, 0., 1.)) return vec2(0.);
  const vec2 cut = vec2(1., 708. / 1024.); vec4 r = texture(rubbed, uv); dx /= big; dy /= big;
  float a = textureGrad(prints, vec2(uv.x, (316. + 708. * uv.y) / 1024.), dx * cut, dy * cut).r * (1. - r.r) + .13 * r.r * (1. - r.r);
  for (int i = 0; i < 3; i++) {
    float k = abs(marks[i].w); if (k < .004) continue; float c = cos(marks[i].z), s = sin(marks[i].z); vec2 q = mat2(c, -s, s, c) * (g - marks[i].xy) / .30; if (max(abs(q.x), abs(q.y)) > .49) continue;
    a = 1. - (1. - a) * (1. - k * (1. - r.b) * textureGrad(prints, vec2(marks[i].w > 0. ? 158. : 474., 158.) / 1024. + q * (316. / 1024.), dx * big, dy * big).r);
  }
  /* Breath catches on glass that's clean, and not where there's grease. That's how a print you couldn't see shows up. */
  float n = sin(g.x * 41. + sin(g.y * 57.) * 1.7) * sin(g.y * 47. - sin(g.x * 39.) * 1.9), fog = max(r.g * (1. + .10 * n * (1. - r.g)) - .05, 0.); return vec2(a, (1. - exp(-2.6 * fog * fog)) * 1.06 * (1. - .45 * a)) * dirty.x;
}
/* How far g is from the line, which is drawn from dreaming.x to dreaming.y, counted in places. */
float along(vec2 g) {
  float d = 9.; int a = int(dreaming.x), b = int(ceil(dreaming.y));
  for (int i = a; i < b && i < ${le-1}; i++) {
    vec4 q = dream[i >> 1]; vec2 p0 = (i & 1) == 0 ? q.xy : q.zw, p1 = (i & 1) == 0 ? q.zw : dream[(i + 1) >> 1].xy, e = p1 - p0;
    float s = clamp(dot(g - p0, e) / max(dot(e, e), 1e-6), max(dreaming.x - float(i), 0.), min(dreaming.y - float(i), 1.)); d = min(d, length(g - p0 - e * s));
  }
  return d;
}
#endif
`,ct=`
#ifdef LIT
    vec2 mess = grime(vL.xy - vec2(0., ${se(J.y)}), lx.xy, ly.xy); w += mess.x * .010 + mess.y * .05; g -= L.xy / max(L.z, .3) * .022 * dirty.y;
#endif
`,ht=`
#ifdef LIT
    if (dreaming.w > .002) {
      float d = along(g), r = dreaming.z, tip = 0.;
      { int i = int(dreaming.y); vec4 q = dream[min(i, ${le-1}) >> 1], z = dream[min(i + 1, ${le-1}) >> 1]; vec2 p = mix((i & 1) == 0 ? q.xy : q.zw, (i & 1) == 0 ? z.zw : z.xy, fract(dreaming.y)); tip = exp(-length(g - p) * 16.) * step(dreaming.y, ${se(le-1.01)}); }
      float line = clamp(.5 - (d - r) / max(w, .004), 0., 1.), glow = exp(-max(d - r, 0.) * 15.);
      col += dreamt * (glow * .42 + tip * .5) * dreaming.w; col = mix(col, mix(dreamt, vec3(1.), .30 + .6 * tip), line * dreaming.w);
    }
    {
      /* The lights near it are in there too, the right way round for a mirror. */
      vec3 here = vP + vec3(T(${w.spot}).x, 0., T(${w.spot}).y);
      for (int i = 0; i < ${ie}; i++) {
        float k = balls[i].w; if (k <= .002) continue;
        vec3 o = balls[i].xyz - here; float b = dot(o, R); if (b <= 0.) continue;
        float miss = length(o - R * b), r = .15; vec3 hue = hues[i];
        col += F * k * (hue * 2.2 * exp(-max(miss - r, 0.) * 7.) + mix(hue, vec3(1.), .6) * 7. * smoothstep(r * 1.08, r * .72, miss));
      }
    }
    if (swallowed.w > .002) { vec3 l = swallowed.xyz - vP; col += gulp * swallowed.w * .55 * exp(-dot(l, l) * 9.); }
    float pane = 0.;
    if (dirty.y > .01) {
      /* There's a window behind you, and it's in there. It's the first thing you see on any clean glass, and the first thing that goes when it's dirty. */
      const vec3 to = vec3(-.4714, .4243, .7731), side = vec3(.8538, 0., .5206), top = vec3(.2209, .9055, -.3623);
      float d = dot(R, to); vec2 p = vec2(dot(R, side), dot(R, top)) / max(d, .05), e = abs(p) - vec2(.30, .36), q = min(e, vec2(0.)); float z = fwidth(p.x) + .006;
      pane = step(0., d) * (1. - smoothstep(-z, z, max(e.x, e.y))) * smoothstep(.012 - z, .012 + z, abs(p.x)) * smoothstep(.012 - z, .012 + z, abs(p.y + .05));
      col += pane * F * mix(1.25, .28 * (1. - hush), night) * dirty.y * (1. - .85 * mess.x) * (1. - mess.y) * vec3(.93, .97, 1.);
    }
    if (mess.x + mess.y > .002) {
      /* Grease isn't a color. It catches whatever light there is, so you see it best where there's something bright over it, or something lit behind it. */
      float air = full * o.x * mix(1., .09, night) * (1. - .8 * hush), over = box(R, 1.1) * mix(1., .16, night) * (1. - .8 * hush); vec3 through = c0.rgb * glow, near = vec3(0.);
      { vec3 here = vP + vec3(T(${w.spot}).x, 0., T(${w.spot}).y); for (int i = 0; i < ${ie}; i++) { vec3 l = balls[i].xyz - here; near += hues[i] * balls[i].w * .10 / (.12 + dot(l, l)); } }
      col = mix(col, vec3(.235, .24, .25) * (.16 + .55 * air + .95 * over) + through * .34 + near, clamp(mess.x * .90, 0., 1.));
      col = mix(col, vec3(.44, .45, .47) * (.20 + .60 * air + .60 * over) + through * .60 + near, clamp(mess.y * .84, 0., 1.));
    }
#endif
`,dt=`
  /* What it has eaten. Its front lets it through, the way a hand does over a torch: nearly white where there's most of it, and all color where it runs out. */
  vec4 fed = T(${w.food});
  if (fed.w > .002) {
    vec3 hue = T(${w.food+1}).rgb;
    if (m == 0 && (vI.w == ${S("body")} || vI.w == ${S("pelvis")})) {
      float top = mix(.055, .60, fed.x) + vL.x * fed.y + vL.z * fed.z, deep = top - vL.y, heart = nv * nv;
      float in_ = smoothstep(-.045, .075, deep), e = fed.w * (in_ * mix(.66, 1.12, heart) + (1. - in_) * .46 * exp(min(deep, 0.) * 8.));
      float hot = in_ * heart * smoothstep(0., .22, deep) * smoothstep(.0, .5, fed.w);
      vec3 lamp = mix(hue, mix(hue, vec3(1.), .80), hot * .86) * (.90 + .10 * full);
      col = mix(col, lamp, clamp(e, 0., .97));
      /* Nearly nothing left: one small spot, right in the middle of it. */
      vec2 q = (vL.xy - vec2(fed.y * .1, .325)) / vec2(.175, .150); float last = exp(-dot(q, q)) * smoothstep(.0, .16, vL.z) * (1. - smoothstep(.12, .34, fed.x)) * fed.w;
      col = mix(col, mix(hue, vec3(1.), .55 * last), clamp(last * 1.25, 0., .95));
    } else if (m != 2) {
      vec3 l = ${rt(S("body"),nt)} - vP; float d = dot(l, l), k = fed.w * (.25 + .75 * fed.x) * max(dot(N, l) / sqrt(d + 1e-5) * .75 + .25, 0.) * .055 / (.05 + d);
      col = fits(col + (m == 0 || m == 6 ? c * 1.5 : c + vec3(.05)) * hue * k * mix(.8, 1.35, night));
    }
  }
#ifdef LIT
  if (swallowed.w > .002) {
    vec3 l = swallowed.xyz - vP; float d = dot(l, l), k = swallowed.w * exp(-d * 13.);
    if (m == 0) col = mix(col, mix(gulp, vec3(1.), .7 * smoothstep(.55, 1., k)), clamp(k * 1.5, 0., .95)); else if (m != 2) col += gulp * k * .30;
  }
  {
    vec3 here = vP + vec3(T(${w.spot}).x, 0., T(${w.spot}).y), more = vec3(0.), wet = vec3(0.);
    for (int i = 0; i < ${ie}; i++) {
      if (balls[i].w <= .002) continue;
      vec3 l = balls[i].xyz - here; float d = dot(l, l), far = sqrt(d + 1e-5); l /= far;
      float e = balls[i].w * .20 / (.05 + d * (1. + 1.6 * d)), round = clamp((dot(N, l) + .30) / 1.30, 0., 1.);
      more += hues[i] * e * round * round; wet += hues[i] * e * pow(max(dot(R, l), 0.), 9.);
    }
    if (m == 0 || m == 6) col = fits(col + c * more * mix(.62, .62, night)); else if (m != 2) col += c * more + wet * mix(.085, .11, night) + more * .012;
  }
#endif
`,ft=`
#ifdef LIT
  if (sheet.x > 0. && fade.x > 0. && !(vI.w >= ${S("palmL")} && vI.w <= ${S("finger2L")}) && !(vI.w >= ${S("palmR")} && vI.w <= ${S("finger2R")})) { float a = (1. - look.y) * smoothstep(0., 1., (gl_FragCoord.y - fade.x) * fade.y); colour = vec4((encode(col) + grain(gl_FragCoord.xy) / 255.) * a, a); return; }
#endif
`;function Rt(e){const o=(d,c,m=!1)=>{e.includes(d)||console.warn(`The stage has changed. The front page can't find where to put its lights (“${d.slice(0,40)}”).`),e=e.replace(d,()=>m?d+c:c+d)};o(`void main() {
  row = vI.x;`,lt),o("/* Its left eye is on the viewer's right. */",ct),o("vec4 wet = T(",ht);const t=e.indexOf(`#ifndef PAGE
  /* A ball of light.`),s=e.indexOf("#endif",t);return t<0||s<0?console.warn("The stage has changed. The front page can’t find its ball of light."):e=e.slice(0,t)+dt+e.slice(s+6),o("/* On a page there is nothing behind it but the page. */",ft),e}function Mt(e){const o=(s,d)=>{e.includes(s)||console.warn(`The stage has changed. The front page can’t find a light on its floor (“${s.slice(0,40)}”).`),e=e.replace(s,`${s}
#ifdef LIT
 * ${d}
#endif
`)};o("vec3(.95, .98, 1.04) * .040",".62"),o("lands(vP, vec3(0., 1., 0.), vAt, vWay) * .20",".10");const t="light *= edge * vO.z;";return e.includes(t)||console.warn("The stage has changed. The front page can’t keep the light on its floor off the words."),e=e.replace(t,"light *= edge * vO.z * (1. - smoothstep(-.30, .34, vP.z - vHere.y));"),e.replace("uniform float night, hush;",`uniform float night, hush;
#ifdef LIT
uniform float bare;
#endif`).replace("  colour = shade;",`#ifdef LIT
  shade *= 1. - bare;
#endif
  colour = shade;`)}const vt=()=>{const e=new st(new Uint8Array(4),2,2,it);return e.needsUpdate=!0,e};class Nt{balls=Array.from({length:ie},()=>new me);hues=Array.from({length:ie},()=>new Te(1,1,1));swallowed=new me;gulp=new Te(1,1,1);dream=Array.from({length:le/2},()=>new me);dreaming=new me(0,0,.012,0);dreamt=new Te(1,1,1);dirty=new Be;marks=Array.from({length:3},()=>new me);foot={y:0,over:1};bare=0;fade=new Be;none=vt();uniforms={balls:{value:this.balls},hues:{value:this.hues},swallowed:{value:this.swallowed},gulp:{value:this.gulp},dream:{value:this.dream},dreaming:{value:this.dreaming},dreamt:{value:this.dreamt},dirty:{value:this.dirty},marks:{value:this.marks},fade:{value:this.fade},bare:{value:0},prints:{value:this.none},rubbed:{value:this.none}};glass(o,t){this.uniforms.prints.value=o??this.none,this.uniforms.rubbed.value=t??this.none}ready(o,t){const s=this.foot;this.fade.set(s.y?(o-s.y)*t:0,1/(s.over*t)),this.uniforms.bare.value=this.bare}off(){for(const o of this.balls)o.w=0;for(const o of this.marks)o.w=0;this.swallowed.w=this.dreaming.w=this.foot.y=this.bare=0,this.dirty.set(0,0),this.glass(null,null)}}const mt=Ye.map(e=>e==="body"||["neck","pelvis"].includes(e)?0:/^(thigh|shin)/.test(e)?e.endsWith("L")?9:10:e.startsWith("foot")?e.endsWith("L")?11:12:["head","face","antenna","branchA","branchB","budA","budB"].includes(e)?1:Ze.includes(e)?e.endsWith("L")?2:3:e==="ball"||e.startsWith("egg")||e.startsWith("chip")?4:e==="cup"||e==="stand"?5:e==="cup2"?6:e==="wall"?7:8),G=e=>Number.isInteger(e)?e+".":String(e),ut={body:0,head:1,upperL:2,foreL:2,handL:2,upperR:3,foreR:3,handR:3,ball:4,cup:5,cup2:6,wall:7,lamp:8,thighL:9,shinL:9,footL:11,thighR:10,shinR:10,footR:12},ge=["shinL","shinR","footL","footR"],xe=["upperL","upperR","foreL","foreR"],pt={0:ge,1:[...ge,"thighL","thighR"],2:[...ge,"upperR"],3:[...ge,"upperL"],9:[...xe,"footR"],10:[...xe,"footL"],11:xe,12:xe},Pe=(e,o=pt[e]??[])=>Object.keys(H).reduce((t,s)=>ut[s]===e||o.includes(s)?t:t|1<<H[s],0),gt=~["cup","cup2","wall","lamp"].reduce((e,o)=>e|1<<H[o],0),Ue=`
#ifdef PAGE
#define ONLY(x) ((x) & ${gt})
#else
#define ONLY(x) (x)
#endif
`,ye=`
precision highp float;
precision highp int;
uniform highp sampler2D pose;
int row;
#define T(x) texelFetch(pose, ivec2(x, row), 0)
const vec3 KEY = vec3(-.302, .889, .343);
`,we=`
/* How much of a round light (direction k, spread a) a rod from c to c + e with radius r covers. */
float covers(vec3 p, vec3 k, float a, vec3 c, vec3 e, float r) {
  vec3 w = p - c;
  float b = dot(k, e), ee = dot(e, e), across = max(ee - b * b, 0.);
  float s = across > 1e-6 ? clamp((dot(e, w) - b * dot(k, w)) / across, 0., 1.) : (b < 0. ? 1. : 0.);
  vec3 v = c + e * s - p;
  float t = dot(v, k), R = max(t, 0.) * a + 1e-4, d = length(v - k * t);
  float f = min(1., 1.27 * r / R) * min(1., (sqrt(across) + 2. * r) / (2. * R));
  return f * (1. - smoothstep(abs(r - R), r + R, d)) * smoothstep(-r, r * .4, t);
}
/* Share of the half-sphere over n that a ball at v (from the point) with radius r hides. */
float hides(vec3 v, vec3 n, float r) {
  float l = max(length(v), 1e-4), h = max(l / r, 1.), u = dot(n, v) / l;
  return pow(clamp(.5 * (u * h + 1.), 0., 1.), 1.5) / (h * h);
}
/* see says which stand-ins to ask about, a bit for each. */
vec2 shut(vec3 p, vec3 n, int see, bool ground) {
  vec2 o = vec2(1.);
  for (int i = 0; i < ${w.count}; i++) {
    if ((see >> i & 1) == 0) continue;
    vec4 a = T(${w.blocks} + i * 2);
    if (a.w <= 0.) continue;
    vec4 b = T(${w.blocks} + 1 + i * 2);
    float s, k;
    if (i < 2) {
      /* Body and head are stretched balls: measure in a space where they are round. */
      vec3 q = a.w / b.xyz, v = (a.xyz - p) * q;
      s = hides(v, normalize(n / q), a.w);
      k = covers(vec3(0.), normalize(KEY * q), .435, v, vec3(0.), a.w);
    }
#ifndef PAGE
    else if (i == ${H.wall}) {
      if (!ground && p.y > a.y) continue;
      vec2 d = abs(p.xz - a.xz) - b.xz; float e = length(max(d, 0.)), t = max(a.y - p.y, 0.), run = b.z / (b.z + e * .7);
      s = .5 * (1. - e / sqrt(e * e + t * t + 1e-5)) * run * (ground ? 1. : max(0., -sign(p.x - a.x) * n.x));
      k = ground ? .55 * run * pow(clamp(1. - e / (t * .62 + .02), 0., 1.), 2.) : 0.;
    } else if (i == ${H.cup} || i == ${H.cup2}) {
      /* A standing cylinder: a.xyz is its foot, b.y its top. */
      vec2 q = p.xz - a.xz; float r = a.w, e = max(length(q) - r, 0.), t = max(b.y - p.y, 0.);
      if (ground) { float w = r / (r + e * .8); s = .5 * (1. - e / sqrt(e * e + t * t + 1e-5)) * w; k = .6 * w * pow(clamp(1. - e / (t * .6 + .02), 0., 1.), 2.); }
      else { vec3 c = vec3(a.x, clamp(p.y, r, max(b.y - r, r)), a.z); s = hides(c - p, n, r); k = 0.; }
    }
#endif
    else {
      vec3 e = b.xyz - a.xyz; float ee = dot(e, e), h = ee > 0. ? clamp(dot(p - a.xyz, e) / ee, 0., 1.) : 0.;
      s = hides(a.xyz + e * h - p, n, a.w);
      k = covers(p, KEY, .435, a.xyz, e, a.w);
    }
    o *= 1. - clamp(vec2(s, k), 0., .93);
  }
  return o;
}
/* Light off the floor at p, facing n: less of it where the body stands. */
float bounce(vec3 p, vec3 n) {
  vec4 at = T(${w.blocks}), size = T(${w.blocks+1});
  vec2 off = (p.xz + n.xz * min(p.y / max(-n.y, .35), 1.2) - at.xz) / size.xz;
  return 1. - pow(1. + dot(off, off), -1.5) * (1. - .8 * smoothstep(.03, .6, at.y - size.y));
}
/* Light bounces around between white things, so their shadows are never as dark as the sums say. */
vec3 bounced(float a, vec3 c) {
  return max(vec3(a), ((a * (2.0404 * c - .3324) + (-4.7951 * c + .6417)) * a + (2.7552 * c + .6903)) * a);
}
vec3 encode(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
/* A grain of noise under one step of the screen, so long soft fades do not band. */
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
`,Re=`
vec3 eyes() {
  vec4 l = T(${w.face+1}), r = T(${w.face+3});
  return T(${w.face}).rgb * T(${w.gaze}).w * (.45 + .55 * clamp((l.x * l.y + r.x * r.y) * ${G(+(.5/(Oe.w*Oe.h)).toFixed(3))}, 0., 1.));
}
/* The middle of its glass, and which way that faces. */
void glass(out vec3 at, out vec3 way) {
  vec4 a = T(${S("head")*4}), b = T(${S("head")*4+1}), c = T(${S("head")*4+2});
  vec4 q = vec4(0., ${G(J.y-.08)}, ${G(J.z+J.d/2)}, 1.);
  at = vec3(dot(a, q), dot(b, q), dot(c, q)); way = vec3(a.z, b.z, c.z);
}
/* How much of that light lands at p, which faces n. */
float lands(vec3 p, vec3 n, vec3 at, vec3 way) { vec3 l = at - p; float d = dot(l, l); l /= sqrt(d + 1e-5); return max(dot(n, l) * .8 + .2, 0.) * max(-dot(l, way) + .42, 0.) * .7 / (.30 + d); }
vec3 bud(int b) { return vec3(T(b * 4).w, T(b * 4 + 1).w, T(b * 4 + 2).w); }
`,Ke=`
uniform vec4 sheet;
vec4 place(vec4 at) {
  if (sheet.x <= 0.) return at;
  vec4 g = T(${w.page});
  return vec4((at.xy - sheet.yz * at.w) * g.z + g.xy * at.w, at.z * sheet.x + at.w * ((2. * g.w + 1.) * sheet.x - 1.), at.w);
}
`,Et=`
${ye}
uniform mat4 view, lens;
uniform vec3 eye;
uniform float night;
uniform vec3 budColour;
${Ke}
${Re}
in vec3 position, normal;
in vec4 tag;
/* What it lights itself with at night: its eyes on its paws, its buds on the top of its head. */
out vec3 vG;
out vec3 vP, vN, vL, vE;
flat out ivec4 vI;
flat out vec2 vX;
flat out vec3 vEye;
const int FAMILY[${Ye.length}] = int[](${mt.join(",")}), SEES[13] = int[](${Array.from({length:13},(e,o)=>Pe(o)).join(",")});
${Ue}
/* Shadows this soft are worked out at the corners of its triangles, and nobody can tell. At every pixel they would be most of what a robot costs. */
out vec3 vO;
${we}

/* Bends a part along its own y, like something soft. */
void curl(inout vec3 p, inout vec3 n, vec2 by, float len) {
  float a = length(by); if (a < 1e-4) return;
  vec2 d = by / a; float k = a / len, t = max(p.y, 0.) * k, s = sin(t), c = cos(t);
  vec2 along = d * dot(p.xz, d), side = p.xz - along;
  float x = dot(p.xz, d), y = min(p.y, 0.);
  p = vec3(side + d * (x * c + (1. - c) / k), 0.).xzy + vec3(0., s / k - x * s + y, 0.);
  float nx = dot(n.xz, d); vec2 ns = n.xz - d * nx;
  n = vec3(ns + d * (nx * c + n.y * s), 0.).xzy + vec3(0., n.y * c - nx * s, 0.);
}

void main() {
  row = gl_InstanceID; int b = int(tag.x + .5), way = int(tag.z + .5);
  vec4 r0 = T(b * 4), r1 = T(b * 4 + 1), r2 = T(b * 4 + 2), ex = T(b * 4 + 3);
  vec3 p = position, n = normal;
  if (way == 1) curl(p, n, ex.xy, ex.z);
  else if (way == 2) p.y += ex.x * tag.w / 255.;
  else if (way > 2) {
    int o = way == 3 ? ${w.branchA} : ${w.branchB};
    vec4 a = T(o), c = T(o + 1), d = T(o + 2); vec3 s = vec3(a.w, c.w, 0.);
    float t = p.y, u = 1. - t;
    vec3 at = u * u * u * s + 3. * u * u * t * a.xyz + 3. * u * t * t * c.xyz + t * t * t * d.xyz;
    vec3 go = normalize(u * u * (a.xyz - s) + 2. * u * t * (c.xyz - a.xyz) + t * t * (d.xyz - c.xyz));
    vec3 x = normalize(cross(go, vec3(0., 0., 1.))), z = cross(x, go);
    n = x * normal.x + z * normal.z;
    p = at + (x * position.x + z * position.z) * (d.w > 0. ? d.w : 1.);
  }
  vec4 q = vec4(p, 1.), spot = T(${w.spot}); float rise = T(${w.look}).z;
  vP = vec3(dot(r0, q), dot(r1, q), dot(r2, q));
  vN = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n));
  vL = p;
  /* Each robot is lit in its own space. Only here does it take its place in the crowd. */
  vEye = eye - vec3(spot.x, 0., spot.y);
  vec3 e = vEye - vP;
  vE = vec3(r0.x * e.x + r1.x * e.y + r2.x * e.z, r0.y * e.x + r1.y * e.y + r2.y * e.z, r0.z * e.x + r1.z * e.y + r2.z * e.z);
  vI = ivec4(row, int(tag.y + .5), FAMILY[b], b);
  vX = vec2(ex.w, ex.x);
  vec3 N = normalize(vN);
  vO = vec3(shut(vP, N, ONLY(SEES[vI.z]), false), bounce(vP, N));
  vG = vec3(0.);
  if (night > 0.) {
    vec3 at, way; glass(at, way); vec4 look = T(${w.look});
    if (vI.z != 1) vG = eyes() * lands(vP, N, at, way) * .62;
    for (int i = 0; i < 2; i++) { vec3 l = bud(i == 0 ? ${S("budA")} : ${S("budB")}) - vP; float d = dot(l, l); vG += budColour * (i == 0 ? look.x : look.w) * max(dot(N, l) / sqrt(d + 1e-5), 0.) * .030 / (.03 + d); }
  }
  gl_Position = place(lens * view * vec4(vP.x + spot.x, vP.y * rise, vP.z + spot.y, 1.));
}
`,Ot=`
${ye}
uniform vec3 budColour;
uniform float far;
uniform vec4 sheet;
uniform float night, hush;
uniform sampler2D album, dirt;
in vec3 vP, vN, vL, vE;
flat in ivec4 vI;
flat in vec2 vX;
flat in vec3 vEye;
in vec3 vO, vG;
out vec4 colour;
${we}

/* A robot has it from its corners. The things round it have long flat sides with no corners where it matters, so theirs is worked out here. */
vec2 open(vec3 p, vec3 n, int own, bool ground) {
  if (own < 4 || own > 8) return vO.xy;
  int see = 0; for (int i = 0; i < ${w.count}; i++) if (int(T(${w.blocks} + 1 + i * 2).w) != own) see |= 1 << i;
  return shut(p, n, see, ground);
}

/* The light overhead is a big soft rectangle. This is how much of it a surface sees along r, blurred by its roughness. */
float box(vec3 r, float blur) {
  vec2 d = abs(r.xz / max(r.y, .02) - vec2(-.34, .62)) - vec2(1.05, .62);
  return (1. - smoothstep(-blur, blur, d.x)) * (1. - smoothstep(-blur, blur, d.y)) * smoothstep(0., .25 + blur * .3, r.y);
}

float pill(vec2 p, vec4 e) {
  p.y -= e.w;
  if (abs(e.z) > .02) {
    float R = 1. / e.z, s = sign(R); vec2 c = p + vec2(0., R);
    p = vec2(atan(c.x * s, c.y * s) * R, (length(c) - abs(R)) * s);
  }
  float r = min(e.x, e.y); vec2 q = abs(p) - e.xy + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}

float dot2(vec2 v) { return dot(v, v); }
float heart(vec2 p) { p.x = abs(p.x); p.y += .52; if (p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - .3535534; return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y); }
float star(vec2 p, float r, float rf) { const vec2 k1 = vec2(.809016994375, -.587785252292), k2 = vec2(-.809016994375, -.587785252292); p.x = abs(p.x); p -= 2. * max(dot(k1, p), 0.) * k1; p -= 2. * max(dot(k2, p), 0.) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0., 1.); float h = clamp(dot(p, ba) / dot(ba, ba), 0., r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
float rod2(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)) - r; }
/* A drop, fat end down, its tip h above the middle of it. */
float drop(vec2 p, float r, float h) { p.x = abs(p.x); float b = (r - .003) / h, a = sqrt(max(1. - b * b, 0.)), k = dot(p, vec2(-b, a)); return k < 0. ? length(p) - r : k > a * h ? length(p - vec2(0., h)) - .003 : dot(p, vec2(a, b)) - r; }
/* Tears of laughter: one that hangs at the outer corner of an eye and wobbles, and two that fly off it. t is how much, a clock, and the wobble. */
float tear(vec2 p, vec3 t, float side) {
  vec2 q = p - vec2(.118, -.016); float a = .62, c = cos(a), s = sin(a), r = (.027 + .006 * t.z) * t.x;
  float d = drop(vec2(q.x * c + q.y * s, q.y * c - q.x * s), r, r * 2.1);
  for (int i = 0; i < 2; i++) {
    float u = fract(t.y * .85 + float(i) * .5 + side * .23), k = t.x * smoothstep(0., .12, u) * (1. - smoothstep(.55, 1., u));
    vec2 at = vec2(.13 + .15 * u, .03 + .16 * u - .36 * u * u), go = normalize(vec2(.15, .16 - .72 * u)), z = p - at; r = .0125 * k;
    if (r > .0015) d = min(d, drop(vec2(z.x * -go.y + z.y * go.x, -dot(z, go)), r, r * 2.4));
  }
  return d;
}
/* One eye, drawn as if it were its left one: x grows outwards. e is half width, half height, curl, height. k is kind, lid tilt, upper lid, lower lid. */
float eye2(vec2 p, vec4 e, vec4 k) {
  if (k.x > .5) {
    p.y -= e.w;
    if (k.x < 1.5) return heart(p / (e.y * 1.5)) * e.y * 1.5 - .004;
    if (k.x < 2.5) return star(p, e.y * 1.02, .52) - .012;
    if (k.x < 3.5) return min(rod2(p, vec2(e.x, e.y * .62), vec2(-e.x * .7, 0.), .0155), rod2(p, vec2(e.x, -e.y * .62), vec2(-e.x * .7, 0.), .0155));
    return length(p) - e.y;
  }
  float d = pill(p, e); vec2 q = vec2(p.x, p.y - e.w);
  if (k.z > 0.) { float c = cos(k.y), s = sin(k.y), l = q.x * s + (q.y - e.y * (1. - 2. * k.z)) * c, r = min(e.x, e.y) * .30; vec2 u = vec2(d, l) + r; d = min(max(u.x, u.y), 0.) + length(max(u, 0.)) - r; }
  if (k.w > 0.) { float r = min(e.x, e.y) * .30, l = -(q.y + e.y * (1. - 2. * k.w)) - q.x * q.x * 2.4; vec2 u = vec2(d, l) + r; d = min(max(u.x, u.y), 0.) + length(max(u, 0.)) - r; }
  return d;
}
${ot}
void main() {
  row = vI.x; int m = vI.y;
  vec3 V = normalize(vEye - vP), N = normalize(vN);
  vec4 look = T(${w.look});
  float nv = clamp(dot(N, V), 0., 1.), tint = vX.x, green = vI.w == ${S("budB")} ? look.w : look.x;

  /* Colour, roughness and shine of each material. */
  vec3 c = vec3(.905, .896, .871); float rough = .42, shine = .04, sheen = 1.;
  if (m == 1) { c = vec3(.0070, .0077, .0090); rough = .48; shine = .042; }
  else if (m == 3) { c = vec3(.0040, .0045, .0053); rough = .36; shine = .04; }
  else if (m == 4) { c = mix(vec3(.0040, .0045, .0053), budColour, 1. - (1. - green) * (1. - green)); rough = .34; shine = mix(.04, .03, green); }
  else if (m == 5) { c = mix(vec3(.89, .885, .87), vec3(.0050, .0055, .0064), tint); rough = mix(.42, .33, tint); }
  else if (m == 6) { c = mix(vec3(.905, .899, .88), vec3(.0062, .0068, .0078), tint); rough = .4; }
  else if (m == 7) { c = vec3(.91, .885, .84); rough = .5; }
  else if (m == 8 || m == 10) { c = vec3(.0050, .0055, .0064); rough = .40; }
  else if (m == 9) { c = vec3(1.); }
  else if (m == 11) { c = T(${w.face+7}).w > .5 ? T(${w.face+8}).rgb : vec3(.0070, .0077, .0090); rough = .5; shine = .035; }
  /* Its footprint, raised on both soles. The other foot has it the other way round. */
  vec3 ax = dFdx(vP), ay = dFdy(vP), lx = dFdx(vL), ly = dFdy(vL);
  if (m == 11 && (vI.w == ${S("footL")} || vI.w == ${S("footR")}) && T(${w.born}).x > 0.) {
    vec2 mm = vec2(vI.w == ${S("footL")} ? ${G(Fe.x/(ue.foot.wide*.95/2))} : ${G(-22.5/(ue.foot.wide*.95/2))}, ${G(Fe.y/(ue.foot.long*.965/2))}), at = vec2(vL.x, vL.z - ${G(ue.foot.ahead)}) * mm, sx = lx.xz * mm, sy = ly.xz * mm;
    vec4 up = T(${w.born}); for (int i = 0; i < ${at/4}; i++) sole[i] = T(${w.born+1} + i);
    /* How many mm a pixel is here. A ridge under two and a half pixels would only shimmer, so by then it has gone. */
    float w = max(length(sx), length(sy)), see = smoothstep(2.5, 3.8, 2. * sole[0].y / w), soft = 11.;
    /* It comes up from the middle outwards. Each ridge starts as a thread and fills out. */
    float a = smoothstep(0., 1., (up.x * (sole[1].z + soft) - length(at - sole[1].xy)) / soft), thin = (1. - a) * (sole[0].y + .8);
    vec3 before = up.y > .5 ? c : vec3(.0070, .0077, .0090), own = dot(c, vec3(1.)) < .06 ? vec3(.05, .052, .056) : c;
    if (see > 0. && a > 0.) {
      float e = max(.3, w * .6), h = soleRidge(at) - thin, hx = soleRidge(at + vec2(e, 0.)) - thin, hy = soleRidge(at + vec2(0., e)) - thin, r = 1.3 + w * .5;
      vec3 z = vec3(h, hx, hy); z = smoothstep(vec3(-.5 - w * .5), vec3(r), z);
      vec2 g = (z.yz - z.x) / e * see * ${G(1.5/150)};
      vec3 k = cross(ay, N), q = cross(N, ax); float d = dot(ax, k); N = normalize(abs(d) * N - sign(d) * (dot(g, sx) * k + dot(g, sy) * q));
      c = mix(before, mix(own, mix(own * own * .22 + own * .06, own, smoothstep(-.35 - w * .5, .35 + w * .5, h)), see), a);
    } else c = mix(before, c, a);
  }

  vec2 o = open(vP, N, vI.z, false);
  float lit = vI.z > 3 && vI.z < 9 ? bounce(vP, N) : vO.z;
  vec3 R = reflect(-V, N);
  float low = vI.z == 0 ? 1. : smoothstep(-.03, .2, vP.y);
  float up = .5 + .5 * N.y;
  float sky = .47 * up * (1. + .10 * N.z - .30 * N.x * N.x);
  float key = .45 * pow(clamp((dot(N, KEY) + .40) / 1.305, 0., 1.2), 1.3);
  float front = .20 * pow(max(dot(N, vec3(-.21, .10, .972)), 0.), 1.4);
  float under = .62 * (1. - up);
  float full = sky + key + front + under;
  /* Light bouncing between white parts softens what they block, but never the shape itself. */
  float ao = clamp((sky * o.x + key * o.y + front * (.3 + .7 * o.x) + under * mix(.46, 1., lit * low) * (.4 + .6 * o.x)) / full, 0., 1.);
  vec3 col;

  if (m == 2) {
    /* The face. Near-black glass, with the eyes lit just under the surface. */
    vec2 g = vL.xy - vec2(0., ${G(J.y)});
    vec3 L = normalize(vE);
    g -= L.xy / max(L.z, .3) * .008;
    vec4 e1 = T(${w.gaze});
    /* One pixel wide, measured on the glass. Measured on the eye itself it goes wrong in the middle of the arch. */
    vec2 gx = dFdx(g), gy = dFdy(g); float w = max(.8 * sqrt(dot(gx, gx) + dot(gy, gy)), 1e-5);
    vec4 c0 = T(${w.face}), l0 = T(${w.face+1}), l1 = T(${w.face+2}), r0 = T(${w.face+3}), r1 = T(${w.face+4}), mo = T(${w.face+5}), m1 = T(${w.face+6}), ch = T(${w.face+7});
    /* Its left eye is on the viewer's right. */
    vec2 pr = g - e1.yz - vec2(e1.x, 0.), pl = g - e1.yz + vec2(e1.x, 0.); pl.x = -pl.x;
    float dl = eye2(pr, l0, l1), dr = eye2(pl, r0, r1), d = min(dl, dr);
    float mouth = 9., tongue = 9.;
    vec2 mp = g - vec2(m1.x + e1.y * .5, mo.w + e1.z * .5);
    if (mo.x > .5) {
      if (mo.x < 1.5) mouth = pill(mp, vec4(mo.y, mo.z, m1.y, 0.));
      else if (mo.x < 2.5) { /* open: a smile with the lid off */
        vec2 u = vec2(abs(mp.x), mp.y); float top = m1.y * u.x * u.x / max(mo.y * mo.y, 1e-5);
        vec2 z = vec2(u.x / mo.y, max(top - u.y, 0.) / mo.z); float bowl = (pow(pow(z.x, 2.3) + pow(z.y, 2.3), 1. / 2.3) - 1.) * min(mo.y, mo.z);
        mouth = max(bowl, u.y - top); float r = .012; mouth = mix(mouth, length(max(vec2(bowl, u.y - top) + r, 0.)) + min(max(bowl, u.y - top) + r, 0.) - r, 1.);
        tongue = length((mp - vec2(0., -mo.z * .98)) / vec2(1.25, 1.)) - mo.z * .5; tongue = max(tongue, mouth + .010);
      } else if (mo.x < 3.5) { vec2 z = mp / vec2(mo.y, mo.z); mouth = (length(z) - 1.) * min(mo.y, mo.z); }
      else { mp.y -= sin(mp.x * 62.) * mo.z * .8; mouth = length(vec2(max(abs(mp.x) - mo.y, 0.), mp.y)) - m1.y; }
    }
    float on = clamp(.5 - d / w, 0., 1.) * e1.w, lips = clamp(.5 - mouth / w, 0., 1.) * e1.w * m1.z, tng = clamp(.5 - tongue / w, 0., 1.) * m1.w * lips;
    /* Its light spills a little on the glass. Measured from a plain oval, so it is as soft under an arch as over it. */
    vec2 sl = max(l0.xy, vec2(.02 * (1. - smoothstep(.022, .04, l0.y)))), sr = max(r0.xy, vec2(.02 * (1. - smoothstep(.022, .04, r0.y)))); if (l1.x > .5) sl = vec2(l0.y); if (r1.x > .5) sr = vec2(r0.y);
    float gl = max(length(max(abs(pr - vec2(0., l0.w)) - sl * .55, 0.)) - min(sl.x, sl.y) * .5, 0.), gr = max(length(max(abs(pl - vec2(0., r0.w)) - sr * .55, 0.)) - min(sr.x, sr.y) * .5, 0.);
    float glow = (exp(-gl * 17.) + exp(-gr * 17.) + m1.z * .8 * exp(-max(length(mp - vec2(0., mo.x > 1.5 && mo.x < 2.5 ? -mo.z * .5 : 0.)) - mo.y * .7, 0.) * 19.)) * c0.w * e1.w;
    vec2 cq = vec2(abs(g.x - e1.y * .7) - ch.x, g.y - ch.y - e1.z * .7); float cheek = exp(-dot(cq / vec2(.062, .034), cq / vec2(.062, .034))) * ch.z;
    float F = .042 + .30 * pow(1. - nv, 5.);
    /* It reflects its own hand and the ball as they pass. */
    float seen = 0.;
#ifndef FAR
    for (int i = 3; i < 9; i++) {
      if (i == ${H.upperR}) continue;
      vec4 a = T(${w.blocks} + i * 2); if (a.w <= 0.) continue;
      vec4 b = T(${w.blocks+1} + i * 2);
      seen = max(seen, covers(vP, R, .10, a.xyz, b.xyz - a.xyz, a.w) * (i == 8 ? .1 : 1.));
    }
#endif
    float room = (.012 + .27 * box(R, .55) + .022 * smoothstep(-.05, -.8, R.y) + .10 * pow(1. - nv, 2.)) * (1. - .55 * night);
    col = vec3(.0011, .0012, .0015) + F * mix(room, .17, seen) * mix(.5, 1., o.x) * vec3(.98, 1., 1.03);
    col += c0.rgb * glow * mix(.10, .15, night) + vec3(.95, .16, .22) * cheek;
    /* Its brain, or anything else that is a picture, lit under the same glass. */
    vec4 pic = T(${w.mind});
    if (pic.w > .002) { vec4 b = texture(album, pic.xy + clamp(g / vec2(${G(Y.w)}, ${G(Y.h)}) + .5, 0., 1.) * pic.z); vec3 l = b.rgb / max(b.a, 1e-4); l = mix(l / 12.92, pow((l + .055) / 1.055, vec3(2.4)), step(.04045, l)); col = mix(col, l, b.a * pic.w); }
    col = mix(col, c0.rgb, max(on, lips)); col = mix(col, vec3(.92, .13, .20), tng);
    vec4 wet = T(${w.face+9});
    if (wet.x > .02) { float t = min(tear(pr, wet.xyz, 0.), tear(pl, wet.xyz, 1.)); col += vec3(.04, .35, .7) * .16 * exp(-max(t, 0.) * 30.) * wet.x; col = mix(col, mix(vec3(.10, .50, .95), vec3(.62, .9, 1.), smoothstep(-.004, -.022, t)), clamp(.5 - t / w, 0., 1.)); }
#ifndef PAGE
    /* Dust, and the prints your fingers left. It lies on the glass, so what's lit under it is dimmer and softer. */
    float dust = T(${w.food+1}).w;
    if (dust > .002) { float q = dust * texture(dirt, clamp(g / vec2(${G(Y.w)}, ${G(Y.h)}) + .5, 0., 1.)).r; col = mix(col, vec3(.215, .208, .196) * (.35 + .75 * full * o.x) * mix(1., .16, night) + c0.rgb * glow * .16, q * .86); }
#endif
  } else {
    float ink = 1. - smoothstep(.1, .3, dot(c, vec3(.3333)));
    vec3 light = full * bounced(ao, c);
    /* A lit bud holds the brand green even on its shaded side. */
    if (m == 4) light = mix(light, vec3(1.06), .55 * green);
    /* Shade leans a touch cool. */
    col = c * light * mix(vec3(.985, .995, 1.012), vec3(1.), clamp(full * ao, 0., 1.));
    float F = shine + (1. - shine) * pow(1. - nv, 5.) * (1. - rough) * (1. - rough);
    /* Satin: the soft light above, spread by the surface, and a little of the room round the edges. */
    float hot = box(normalize(R + N * rough * .35), .25 + rough * 1.1);
    float edge = mix(.42 - .30 * abs(R.x) + .3 * max(R.y, 0.), .16, ink);
    col += F * (hot * mix(2.9, 1.5, ink) * o.y + edge * o.x);
    /* Dark flags either side of the camera: a white thing on white needs a grey edge. */
    col *= 1. - (1. - ink) * .26 * pow(1. - nv, 2.2);
    if (m == 0 && vI.w == 0) {
      /* The hairline above its weighted base. */
      float h = abs(vL.y - ${G(Ie.seam)}), w = fwidth(vL.y);
      col *= 1. - .42 * (1. - smoothstep(.0012, .0012 + w * 1.2, h)) * min(1., .0036 / w);
    }
    if (m == 9) col = vec3(.93, .925, .91);
    if (night > 0.) {
      /* Its black parts would be lost against a black room, so they go a little grey. The full stop goes the colour of the words it ends. */
      vec3 d = m == 1 || m == 3 || m == 8 || m == 10 ? c + vec3(.013, .014, .016) : m == 4 ? c + vec3(.013, .014, .016) * (1. - green) : c;
      if (m == 5) d = mix(d, vec3(.9), tint);
      /* One lamp, right overhead and turned down, and what little the room gives back. White at the top, nearly gone by the bottom: that's what makes it round. */
      float lamp = .92 * pow(clamp((dot(N, KEY) + .10) / 1.02, 0., 1.), 2.7) * mix(.16, 1., o.y) * (1. - .93 * hush), air = (.010 + .026 * up) * (.25 + .75 * o.x) + .022 * (1. - up) * lit;
      vec3 n = d * (lamp * vec3(.95, .98, 1.04) + air * (m == 11 ? 3. : 1.) * vec3(.70, .84, 1.18) + vG);
      n += F * hot * 1.5 * o.y * (1. - .92 * hush) * vec3(.95, .98, 1.04);
      /* A thin line of light down its edges, or you couldn't tell where it stops. */
      n += pow(1. - nv, m == 3 || m == 4 ? 2.2 : 3.6) * (.18 + .82 * up) * (m == 3 || m == 4 ? .34 : mix(.30, .16, ink)) * (.4 + .6 * o.x) * (1. - .5 * hush) * vec3(.76, .88, 1.12);
      if (m == 4) n = mix(n, (1. - .45 * hush) * budColour * (.58 + .52 * full) + F * hot * 1.2, green);
      if (m == 5) n = mix(n, vec3(.93) * (.80 + .22 * full), tint);
      if (m == 9) n = col;
      col = mix(col, n, night);
    }
  }

#ifndef PAGE
  /* A ball of light. Its white parts let it through, the way a hand does over a torch, so you can see it going down. */
  vec4 lamp = T(${w.food});
  if (m == 5 && tint < -.5) { vec3 t = T(${w.food+1}).rgb; float heart = pow(nv, 2.2); col = mix(t * mix(.80, 1., heart), vec3(1.), .66 * smoothstep(.34, 1., heart)); }
  else if (lamp.w > .002) {
    vec3 t = T(${w.food+1}).rgb, l = lamp.xyz - vP; float d = dot(l, l), k = lamp.w * exp(-d * 7.5);
    /* Brightest right in front of it, where the shell's lit through. By the edges it's only what the inside throws back, and past them the shell's white again. */
    if (m == 0 || m == 6) { float q = exp(-d * 26.), a = lamp.w * (2.9 * q + .08 * exp(-d * 6.)); col = mix(col, mix(t, vec3(1.), .62 * smoothstep(.34, .60, q) * smoothstep(.25, .7, lamp.w)) * mix(.84 + .22 * full, 1., night), clamp(a, 0., .93)); }
    else if (m != 2) col += t * k * mix(.22, .42, step(2.5, float(m)) * step(float(m), 4.5));
    else col += t * k * .30;
  }
#endif

  /* On a page there is nothing behind it but the page. */
  if (sheet.x > 0.) { float a = 1. - look.y; colour = vec4((encode(col) + grain(gl_FragCoord.xy) / 255.) * a, a); return; }
  /* Far things thin out into the white, or into the dark. */
  float mist = smoothstep(far, far * 2.6, length(vEye - vP)) * .55;
  /* The ones that got it keep a hint of green when they step back. */
  float pale = max(m == 4 ? look.y * (1. - .4 * green * step(look.y, .9)) : look.y, mist);
  col = mix(col, mix(vec3(1.), vec3(.0033, .0037, .0044), night), pale);
  colour = vec4(encode(col) + grain(gl_FragCoord.xy) / 255., 1.);
}
`,Ft=`
${ye}
uniform mat4 view, lens;
${Ke}
uniform vec3 eye;
uniform float far;
uniform float night;
${Re}
in vec3 position;
out vec3 vP, vO;
out vec2 vQ;
/* At night: where its glass is, which way it faces, what colour its eyes are, and where it stands. */
flat out vec3 vAt, vWay, vEyes;
flat out vec2 vHere;
flat out int vRow, vNear;
flat out float vUp;
${we}
${Ue}
void main() {
  row = gl_InstanceID;
  vRow = row; vec4 spot = T(${w.spot});
  /* It goes where the robot goes, and is only as big as the shadow. Below zero it is for a ball. */
  vec3 at = T(${w.ground}).xyz; float up = max(at.z, 0.);
  vec2 wide = at.z < 0. ? vec2(.5, .42) : vec2(1.8 - .2 * up, 1.4), mid = at.z < 0. ? vec2(.06, -.08) : at.xy + vec2(.6 - .18 * up, -.82 - .35 * up);
  /* A shadow falls to one side. A pool of light lies all round it. */
  vAt = vWay = vEyes = vec3(0.); vHere = at.xy;
  if (night > 0. && at.z >= 0.) { glass(vAt, vWay); vEyes = eyes(); vec2 to = vWay.xz * .45; wide = mix(wide, vec2(2.5, 2.1), night); mid = mix(mid, at.xy + to, night); }
#ifdef FAR
  int all = ONLY(${Pe(-1,["upperL","upperR","foreL","foreR","shinL","shinR"])});
#else
  int all = ONLY(${Pe(-1,["upperL","upperR"])});
#endif
  int near = 0; vec2 lo = vec2(1e3), hi = vec2(-1e3);
  for (int i = 0; i < ${w.count}; i++) {
    if ((all >> i & 1) == 0) continue;
    vec4 a = T(${w.blocks} + i * 2), b = T(${w.blocks} + 1 + i * 2);
    float low = i < 2 ? a.y - b.y : i > ${H.ball} && i < ${H.lamp} ? 0. : min(a.y, b.y) - a.w;
    if (a.w <= 0. || low > .35) continue;
    near |= 1 << i; vec2 r = i < 2 ? b.xz : vec2(a.w), e = i < 2 || i > ${H.ball} && i < ${H.thighL} ? a.xz : b.xz;
    lo = min(lo, min(a.xz, e) - r); hi = max(hi, max(a.xz, e) + r);
  }
  if (near == 0) lo = hi = mid;
  lo = clamp(lo - .2, mid - wide, mid + wide); hi = clamp(hi + .2, mid - wide, mid + wide);
  bool plain = position.y < .5;
  vec2 p = mix(mix(lo, hi, position.xz * .5 + .5), mid + wide * position.xz, plain ? 1. : max(position.y - 2., 0.));
  vP = vec3(p.x, 0., p.y); vQ = (p - mid) / wide; vUp = up;
  vNear = plain ? ~0 : position.y < 1.5 ? near : 0;
  vO = vec3(shut(vP, vec3(0., 1., 0.), all & ~vNear, true), spot.w * (1. - smoothstep(far, far * 2.6, length(eye - vP - vec3(spot.x, 0., spot.y))) * .55));
  gl_Position = place(lens * view * vec4(vP.x + spot.x, 0., vP.z + spot.y, 1.));
  /* On a page it lies behind everybody, so a shadow only ever falls on the page. */
  if (sheet.x > 0.) gl_Position.z = gl_Position.w * .99999;
}
`,Bt=`
${ye}
uniform vec4 sheet;
uniform float night, hush;
in vec3 vP, vO;
in vec2 vQ;
flat in int vRow, vNear;
flat in float vUp;
flat in vec3 vAt, vWay, vEyes;
flat in vec2 vHere;
out vec4 colour;
${we}
${Re}
void main() {
  row = vRow;
  vec2 o = vO.xy * shut(vP, vec3(0., 1., 0.), vNear, true);
  /*
   * Fitted to the film's own floor, pixel by pixel. Close under things it is dark and tight, then one soft tail
   * falls away from the light. Everything else stays pure white, so there is no edge to find.
   */
  float S = 1. - (1. - .46 * pow(1. - o.x, 3.4)) * (1. - .93 * (1. - o.y));
  vec3 c = 1. - S * vec3(1., .985, .965);
  /* The tail thins out slowly as it leaves the robot. Ended sharply it would draw a line across the white, and a line is a horizon. */
  float w = (1. - smoothstep(mix(.3, .675, vUp), 1., vQ.x)) * (1. - smoothstep(.78, 1., -vQ.x)) * (1. - smoothstep(.82, 1., vQ.y)) * (1. - smoothstep(-.18 * vUp, 1., -vQ.y));
  c = mix(vec3(1.), c, w * vO.z);
  /* Laid over the page as a shade, so it comes out the same on white as if it had been painted there. */
  vec3 day = encode(c) + grain(gl_FragCoord.xy) / 255.; float m = min(day.r, min(day.g, day.b)); vec4 shade = vec4(day.rgb - m, 1. - m);
  if (night > 0.) {
    /*
     * In the dark there's nothing to shade, so it's light that's laid down instead: a soft pool from the lamp, with its own shadow in the middle of it,
     * and in front of it whatever colour its eyes are.
     */
    vec2 q = (vP.xz - vHere - vec2(0., .10)) / vec2(1.30, 1.0), g = (vP.xz - vHere - vWay.xz * .85) / vec2(1.05, .95); float edge = (1. - smoothstep(.55, 1., abs(vQ.x))) * (1. - smoothstep(.55, 1., abs(vQ.y)));
    vec3 light = vec3(.95, .98, 1.04) * .040 * (1. - .9 * hush) * exp(-dot(q, q) * 1.6) * (1. - .94 * S) + vEyes * lands(vP, vec3(0., 1., 0.), vAt, vWay) * .20 * exp(-dot(g, g) * 1.1) * (1. - .6 * S);
    light *= edge * vO.z;
    /* It's added to the page's own dark, and that isn't quite black. */
    const vec3 dark = vec3(.0033, .0037, .0044);
    vec3 lit = max(encode(dark + light) - encode(dark) + grain(gl_FragCoord.xy) / 255. * step(.0004, light.g + light.r + light.b), 0.);
    shade = mix(shade, vec4(lit, max(lit.r, max(lit.g, lit.b)) * .5), night);
  }
  colour = shade;
}
`,P={shell:0,rubber:1,glass:2,twig:3,bud:4,ball:5,cup:6,egg:7,lamp:8,lightA:9,wall:10,accent:11},Z={curl:1,stretch:2,branchA:3,branchB:4},M=Math.PI*2,{abs:V,cos:T,sin:k,pow:E,sign:xt,hypot:U,max:I,min:K}=Math,he=e=>{const o=new Map;return t=>{let s=o.get(t);return s===void 0&&o.set(t,s=e(t)),s}};class yt{n=0;m=0;pos=new Float32Array(3*4096);nor=new Int8Array(3*4096);tag=new Uint8Array(4*4096);idx=new Uint32Array(3*8192);vertex(o,t,s,d,c,m,y=1){const g=this.n++,p=127*y/(U(t[0],t[1],t[2])||1);if(g*3+3>this.pos.length){const i=l=>{const h=new l.constructor(l.length*2);return h.set(l),h};this.pos=i(this.pos),this.nor=i(this.nor),this.tag=i(this.tag)}const{pos:a,nor:f,tag:r}=this,v=g*3,n=g*4;return a[v]=o[0],a[v+1]=o[1],a[v+2]=o[2],f[v]=Math.round(t[0]*p),f[v+1]=Math.round(t[1]*p),f[v+2]=Math.round(t[2]*p),r[n]=s,r[n+1]=d,r[n+2]=c,r[n+3]=m,g}sheet(o,t,s,d,c,m={}){const y=S(o),g=this.n,p=.001,a=c,f=m.n??((v,n)=>{const i=d[0],l=d[d.length-1],h=n<=i?i+p*(l-i):n>=l?l-p*(l-i):n,u=a(v+p,h),x=a(v-p,h),b=a(v,K(l,h+p*(l-i))),z=a(v,I(i,h-p*(l-i))),N=[u[0]-x[0],u[1]-x[1],u[2]-x[2]],R=[b[0]-z[0],b[1]-z[1],b[2]-z[2]];return[R[1]*N[2]-R[2]*N[1],R[2]*N[0]-R[0]*N[2],R[0]*N[1]-R[1]*N[0]]}),r=m.flip?-1:1;for(const v of d)for(let n=0;n<s;n++){const i=n/s,l=m.both?.(i,v),h=l?l[0]:a(i,v);this.vertex(h,l?l[1]:f(i,v),y,t,m.way??0,m.w?Math.round(m.w(v,h)*255):0,r)}for(let v=0;v<d.length-1;v++)for(let n=0;n<s;n++){const i=g+v*s+n,l=g+v*s+(n+1)%s;this.tri(i,l,l+s),this.tri(i,l+s,i+s)}}tri(o,t,s){const d=this.pos,c=this.nor,m=o*3,y=t*3,g=s*3,p=d[m],a=d[m+1],f=d[m+2],r=d[y]-p,v=d[y+1]-a,n=d[y+2]-f,i=d[g]-p,l=d[g+1]-a,h=d[g+2]-f,u=v*h-n*l,x=n*i-r*h,b=r*l-v*i;if(u*u+x*x+b*b<1e-18)return;const z=this.m++*3;if(z+3>this.idx.length){const B=new Uint32Array(this.idx.length*2);B.set(this.idx),this.idx=B}const N=u*(c[m]+c[y]+c[g])+x*(c[m+1]+c[y+1]+c[g+1])+b*(c[m+2]+c[y+2]+c[g+2]),R=this.idx;R[z]=o,R[z+1]=N>=0?t:s,R[z+2]=N>=0?s:t}}const q=(e,o=0,t=1)=>Array.from({length:e+1},(s,d)=>o+(t-o)*d/e),F=e=>I(6,Math.round(e/2)*2),qe=(e,o,t)=>he(s=>{const d=V(T(s)),c=V(k(s));let m=0,y=1,g=0,p=0;for(let a=0;a<40;a++){const f=(m+y)/2,r=1-f;g=e*(r*r*r+3*r*r*f+3*r*f*f*t),p=o*(3*r*r*f*t+3*r*f*f+f*f*f),p*d<g*c?m=f:y=f}return U(g,p)}),be=(e,o,t)=>he(s=>E(E(V(T(s))/e,t)+E(V(k(s))/o,t),-1/t)),ce=(e,o)=>xt(e)*E(V(e),o);function wt(e,o){const t=[];return e.forEach((s,d)=>{const c=s[2]??0,m=e[d-1],y=e[d+1];if(!c||!m||!y){t.push([s[0],s[1]]);return}let g=m[0]-s[0],p=m[1]-s[1],a=y[0]-s[0],f=y[1]-s[1];const r=U(g,p),v=U(a,f);g/=r,p/=r,a/=v,f/=v;const n=Math.acos(I(-1,K(1,g*a+p*f)))/2,i=K(c/Math.tan(n),r*.499,v*.499),l=i*Math.tan(n),h=g+a,u=p+f,x=U(h,u)||1,b=s[0]+h/x*(l/k(n)),z=s[1]+u/x*(l/k(n)),N=Math.atan2(s[1]+p*i-z,s[0]+g*i-b);let R=Math.atan2(s[1]+f*i-z,s[0]+a*i-b)-N;R>Math.PI&&(R-=M),R<-Math.PI&&(R+=M);for(let B=0;B<=o;B++){const ee=N+R*B/o;t.push([b+T(ee)*l,z+k(ee)*l])}}),t}function X(e,o,t,s,d,c={}){const m=wt(d,c.arc??4),y=m.length,g=m.map((f,r)=>{const v=m[I(0,r-1)],n=m[r],i=m[K(y-1,r+1)];let l=0,h=0;for(const[u,x]of[[v,n],[n,i]]){const b=U(x[0]-u[0],x[1]-u[1]);b>1e-9&&(l+=(x[0]-u[0])/b/b,h+=(x[1]-u[1])/b/b)}return[h,-l]}),p=c.squash??1,a=q(y-1,0,y-1);e.sheet(o,t,s,a,(f,r)=>{const[v,n]=m[r];return[T(f*M)*v,n,k(f*M)*v*p]},{n:(f,r)=>{const[v,n]=g[r];return[T(f*M)*v,n,k(f*M)*v/p]},way:c.way,w:c.w?f=>c.w(m[f][1]):void 0,flip:c.flip})}function Ae(e,o,t,s,d,c=[0,0,0],m=[1,1,1],y){const g=Math.round(d/2),p=(a,f)=>{const r=f*Math.PI;return[c[0]+k(r)*T(a*M)*s*m[0],c[1]-T(r)*s*m[1],c[2]+k(r)*k(a*M)*s*m[2]]};e.sheet(o,t,d,q(g),p,{n:(a,f)=>{const r=f*Math.PI;return[k(r)*T(a*M)/m[0],-T(r)/m[1],k(r)*k(a*M)/m[2]]},way:y})}function bt(e,o){const{w:t,h:s,d,p:c,front:m,back:y}=J,g=t/2,p=s/2,a=d/2,f=J.y,r=J.z,v=F(76*o),n=Y.gap,i=.009,l=Y.w/2,h=Y.h/2,u=(L,A,$,O)=>$*E(I(0,1-E(V(L)/g,c)-E(V(A)/p,c)),1/O),x=(L,A,$,O,W)=>[c/g*ce(L/g,c-1),c/p*ce(A/p,c-1),W/O*ce($/O,W-1)],b=L=>(L[1]+=f,L[2]+=r,L),z=qe(l+n,h+n,Y.k),N=L=>z(L)+i,R=be(g,p,c),B=he(L=>Math.asin(E(N(L)/R(L),c/2))),ee=(L,A,$,O,W)=>{const C=L*M,D=W>0?B(C):0,te=W>0?D+(Math.PI/2-D)*A:Math.PI/2*(1-A),_=R(C)*E(I(0,k(te)),2/c);return[T(C)*_,k(C)*_,W*$*E(I(0,T(te)),2/O)]};e.sheet("head",P.shell,v,q(I(5,Math.round(12*o))),null,{both:(L,A)=>{const $=ee(L,A,a,m,1),O=x($[0],$[1],A>.999?0:$[2],a,m);return[b($),O]}}),e.sheet("head",P.shell,v,q(I(6,Math.round(14*o))),null,{both:(L,A)=>{const $=ee(L,A,a,y,-1),O=A>.999?[0,0,-1]:x($[0],$[1],A<.001?0:$[2],a,y);return[b($),O]}});const de=(L,A=0)=>he($=>{const W=L($),C=T($)*W,D=k($)*W,te=u(C,D,a,m)-A,_=x(C,D,te,a,m),Q=U(_[0],_[1],_[2])||1,fe=L($+.001),pe=L($-.001),oe=T($+.001)*fe-T($-.001)*pe,j=k($+.001)*fe-k($-.001)*pe,ve=U(oe,j);return[C,D,te,_[0]/Q,_[1]/Q,_[2]/Q,j/ve,-oe/ve]}),Me=([L,A,$,O,W,C,D,te],_,Q,fe,pe=0)=>{const oe=k(fe),j=T(fe),ve=D*_,Ee=te*_;return[[L+ve*Q*oe-O*Q*(1-j),A+Ee*Q*oe-W*Q*(1-j),$-C*Q*(1-j)-pe],[O*j+ve*oe,W*j+Ee*oe,C*j]]},Ve=de(N),ze=(L,A)=>Me(Ve(L*M),-1,i,A*Math.PI/2);e.sheet("head",P.shell,v,q(I(2,Math.round(4*o))),null,{both:(L,A)=>{const[$,O]=ze(L,A);return[b($),O]}}),e.sheet("head",P.rubber,v,[0,1],null,{both:(L,A)=>{const[$,O]=ze(L,1);return $[2]-=.045*A,[b($),O]}}),e.sheet("head",P.rubber,v,[0,1],null,{both:(L,A)=>{const[$,O]=ze(L,1);return[b([$[0]+O[0]*.03*A,$[1]+O[1]*.03*A,$[2]-.045]),[0,0,1]]}});const $e=.009,Ne=qe(l,h,Y.k),Qe=de(L=>Ne(L)-$e,.0015),je=(L,A)=>{const $=L*M;if(A>1)return Me(Qe($),1,$e,(K(A,2)-1)*Math.PI/2,A>2?(A-2)*.03:0);const O=(Ne($)-$e)*A,W=T($)*O,C=k($)*O,D=u(W,C,a,m)-.0015;return[[W,C,D],x(W,C,D,a,m)]},Xe=I(4,Math.round(10*o)),Je=I(2,Math.round(4*o));e.sheet("face",P.glass,v,[...q(Xe),...q(Je,1,2).slice(1),3],null,{both:(L,A)=>{const[$,O]=je(L,A);return[b($),O]}})}function zt(e,o){const{base:t,waist:s,top:d,lo:c,hi:m,tilt:y,seam:g}=Ie,p=Ie.w/2,a=F(76*o),f=Math.asin(E((s-g)/(s-t),c/2)),r=Math.PI/2,v=he(n=>{const i=n<0?c:m,l=k(V(n));return[p*E(I(0,T(n)),2/i),n<0?s-(s-t)*E(l,2/i):s+(d-s)*E(l,2/i)]});e.sheet("body",P.shell,a,q(F(32*o)),(n,i)=>{const[l,h]=v(-f+(f+r)*i);return[T(n*M)*l,h,k(n*M)*l]}),e.sheet("pelvis",P.shell,a,q(F(20*o)),(n,i)=>{const[l,h]=v(-r+(r-f)*i),u=k(n*M)*l;return[T(n*M)*l,h+y*u*E(I(0,(g-h)/(g-t)),1.35),u]}),X(e,"neck",P.rubber,F(36*o),[[.06,-.09],[ke.r-.004,-.085,.02],[ke.r,0,.05],[ke.r-.006,.07,.02],[.05,.075]],{arc:o>.6?4:2})}function Se(e,o,t,s,d,c){const m=F(18*c),y=I(8,Math.round(24*c));e.sheet(o,P.twig,m,q(y),(g,p)=>{const a=(t+(s-t)*p)*(p>.995?.02:1)+.006*E(I(0,1-p/.12),2);return[T(g*M)*a,p,k(g*M)*a]},{n:g=>[T(g*M),0,k(g*M)],way:d})}function re(e,o,t,s,d,c=44){const{w:m,d:y,y0:g,y1:p,belly:a=.5,lo:f=2.6,hi:r=2.6,p:v=2.25,z:n=0,from:i=0,to:l=1}=s,h=g+(p-g)*a,u=be(m/2,y/2,v);e.sheet(o,t,F(c*d),q(F(c*.46*d*(l-i)),i,l),(x,b)=>{const z=(b-.5)*Math.PI,N=k(z),R=x*M,B=u(R)*E(I(0,T(z)),2/(z<0?f:r));return[T(R)*B,z<0?h-(h-g)*E(-N,2/f):h+(p-h)*E(N,2/r),n+k(R)*B]})}function We(e,o,t,s,d,c){const m=t.length-1,[y,g,p]=t[0],[a,f,r]=t[m],v=K(g,p)*c,n=K(f,r)*c,i=y-v,l=a+n,h=(x,b)=>{let z=0;for(;z<m-1&&x>t[z+1][0];)z++;const[N,R]=[t[z],t[z+1]],B=I(0,K(1,(x-N[0])/(R[0]-N[0])));return N[b]+(R[b]-N[b])*B*B*(3-2*B)},u=x=>E(I(0,1-E(I(0,x),2.2)),1/2.2);e.sheet(o,P.shell,F(32*s),q(F(22*s)),(x,b)=>{const z=i+(l-i)*(.5-.5*T(b*Math.PI)),N=x*M,R=z<y?u((y-z)/v):z>a?u((z-a)/n):1,B=h(z,1)/2*R,ee=h(z,2)/2*R;if(B<1e-6)return[0,z,0];const de=E(E(V(T(N))/B,d)+E(V(k(N))/ee,d),-1/d);return[T(N)*de,z,k(N)*de]})}function Ce(e,o,t){const s=`upper${o}`,d=`fore${o}`,{x:c,y:m,z:y,upper:g,fore:p,r:a}=et,f=o==="L"?1:-1;e.sheet("body",P.rubber,F(30*t),q(F(8*t),.2,.66),(r,v)=>{const n=f*r*M,i=v*Math.PI,l=a*1.13;return[f*(c-a*.5+T(i)*a*.34),m-a*.02+k(i)*T(n)*l,y+k(i)*k(n)*l]}),We(e,s,[[a*.02,a*1.84,a*1.76],[g*.55,a*1.94,a*1.8],[g-a*.62,a*1.9,a*1.76]],t,2.2,.46),re(e,d,P.rubber,{w:a*1.74,d:a*1.6,y0:-a*.86,y1:a*.86,lo:2.1,hi:2.1,p:2.1},t,28),We(e,d,[[a*.62,a*1.9,a*1.76],[p*.55,a*2.06,a*1.9],[p-a*.34,a*2.2,a*2]],t,2.35,.3),re(e,d,P.rubber,{w:a*1.8,d:a*1.62,y0:p-a*.5,y1:p+a*.42,lo:3,hi:3,p:2.3,from:.5},t,26),$t(e,o,t)}function Ge(e,o,t,s,d,c,m,y){const p=.003+.003/t,a=.24;e.sheet(o,P.accent,F(I(9,20*t)),t>.6?[0,.4,.76,.88,.96,1,1.05]:[0,.5,.82,1,1.05],(f,r)=>{const v=f*M,n=T(v)*d*r,i=s+k(v)*c*r;return[n,i,m(n,i)+(r>1?-p:.0045*Math.sqrt(I(0,1-I(0,(r-1+a)/a)**2)))]},{way:y})}function $t(e,o,t){const{palm:s,thick:d,middle:c,digit:m,r:y}=tt,g=`palm${o}`,p=2.25,a=be(s,s*.94,2.2),f=t>.6?8:5,r=he(v=>{const n=v*Math.PI;return[E(I(0,k(n)),2/p),-d*ce(T(n),2/p)]});e.sheet(g,P.rubber,F(26*t),q(F(14*t)),(v,n)=>{const i=v*M,l=a(i)*r(n)[0];return[T(i)*l,c+k(i)*l,-r(n)[1]]}),Ge(e,g,t,c,s*.62,s*.59,(v,n)=>d*E(I(0,1-E(U(v,n-c)/a(Math.atan2(n-c,v)),p)),1/p));for(const[v,n,i]of[[`finger1${o}`,m,y],[`finger2${o}`,m,y],[`thumb${o}`,m*.94,y*1.02]]){const l=q(f).map(u=>[i*k(u*Math.PI/2),-.03+i*.8*(1-T(u*Math.PI/2))]),h=q(f).map(u=>[i*T(u*Math.PI/2),n-i+i*k(u*Math.PI/2)]);X(e,v,P.rubber,F(22*t),[...l,[i*1.02,n*.45],...h],{arc:2,way:Z.curl}),Ge(e,v,t,n-i*1.06,i*.6,i*.7,(u,x)=>Math.sqrt(I(0,i*i-u*u-I(0,x-n+i)**2)),Z.curl)}}function _e(e,o,t){const s=`thigh${o}`,d=`shin${o}`,c=`foot${o}`,{thigh:m,shin:y,wide:g,deep:p,stick:a,foot:f}=ue,r=m+.115;re(e,s,P.shell,{w:g,d:p,y0:-.105,y1:r,belly:1-.38,lo:2.15,hi:2.7,p:2.3},t),re(e,s,P.rubber,{w:a*2.5,d:a*2.5,y0:r-.107,y1:r+.013,from:.5},t,32),X(e,d,P.shell,F(30*t),[[0,.05],[a,.05,a*.98],[a,y,a*.98],[0,y]],{arc:t>.6?6:3}),re(e,c,P.accent,{w:f.wide*.95,d:f.long*.965,y0:-.108,y1:-.108+f.high*.6,belly:.4,lo:3.4,hi:3,z:f.ahead,p:2.35,to:.56},t),re(e,c,P.shell,{w:f.wide,d:f.long,y0:-.108+f.sole,y1:-.108+f.high,belly:.3,lo:3.2,hi:2.1,z:f.ahead,p:2.3,from:.3},t)}function De(e,o,t,s,d,c,m=P.cup,y=.78){const g=F(44*c),p=t-d,a=t*y,f=c>.6?4:2,r=v=>v>s*.55?1:0;X(e,o,m,g,[[0,.006],[a*.86,.006],[a*.9,0],[a,0,.028],[t,s-1e-4,d*.5],[p,s,d*.5],[a-d,d*1.5,.05],[0,d*1.5]],{arc:f,way:Z.stretch,w:r})}function kt(e,o){const t=He;Ae(e,"ball",P.ball,t.ball,F(34*o)),De(e,"cup",t.cup.r,t.cup.h,t.cup.wall,o),De(e,"cup2",t.cup.r,t.cup.h,t.cup.wall,o);const s=t.wall.w/2,d=t.wall.d/2,c=F(40*I(o,.7)),m=Math.round(8*I(o,.6)),y=5,g=be(s,d,y),p=(h,u)=>{const x=g(h),b=T(h)*x,z=k(h)*x,N=ce(b/s,y-1)/s,R=ce(z/d,y-1)/d,B=U(N,R);return[b-N/B*u,z-R/B*u,N/B,R/B]},a=h=>{const u=I(0,h)*(Math.PI/2),x=s*.94;return[x*(1-T(u)),1-x+x*k(u),u]},f=[-1,-.98,0,...q(m).slice(1)];e.sheet("wall",P.wall,c,f,(h,u)=>{const[x,b]=u<0?[u<-.99?.006:0,u<-.99?0:.008]:a(u),z=p(h*M,x);return[z[0],b,z[1]]},{n:(h,u)=>{const x=a(u)[2],b=p(h*M,0);return u<0?[b[2],0,b[3]]:[b[2]*T(x),k(x),b[3]*T(x)]},way:Z.stretch,w:h=>h>=0?1:0}),e.sheet("wall",P.wall,c,[0,1],(h,u)=>{const[x,b]=a(1),z=p(h*M,x);return[z[0]*(1-u),b,z[1]*(1-u)]},{n:()=>[0,1,0],way:Z.stretch,w:()=>1});const r=t.lamp,v=F(44*o),n=o>.6?4:2;X(e,"lamp",P.lamp,v,[[r.r-.013,0,.004],[r.r,0,.006],[r.r*.62,r.h,.032],[.03,r.h+.004,.004],[.028,r.h+.012]],{arc:n}),X(e,"lamp",P.lightA,v,[[0,.014],[r.r-.016,.014],[r.r-.013,0]],{flip:!0}),X(e,"lamp",P.rubber,F(14*o),[[.03,r.h],[.027,r.h+.034,.01],[.0085,r.h+.044,.008],[.0075,r.h+.07],[2e-4,r.h+.27]],{arc:3});const i=t.stand.r,l=.16;X(e,"stand",P.cup,F(38*o),[[0,0],[i,0,.012],[i*.985,.03,.03],[i*.9,.062,.05],[i*.9,.098,.05],[i*.985,l-.026,.03],[i,l,.007],[i*.85,l,.007],[i*.62,l-.045,.04],[0,l-.062]],{arc:o>.6?4:2,way:Z.stretch,w:h=>I(0,K(1,(h-.05)/.06))}),Tt(e,o)}const Le=e=>{const o=e*2-1;return Math.sqrt(I(0,1-o*o))*(1-.13*o-.045*o*o)};function Tt(e,o){const{r:t,half:s}=He.egg,d=s*2,c=F(30*o),m=I(6,Math.round(11*o)),y=.006,g=7,p=n=>{const i=n*g%1;return .56+((i<.5?i*2:2-i*2)-.5)*.12},a=(n,i,l)=>{const h=Math.acos(1-2*i),u=I(0,Le(i)*t-l*k(h)),x=i*d-s;return[T(n*M)*u,x+l*T(h),k(n*M)*u]},f=(n,i)=>{const h=I(.001,K(.999,i)),u=(Le(h+.001)-Le(h-.001))*t,x=2*.001*d;return i<.001?[0,-1,0]:i>1-.001?[0,1,0]:[T(n*M)*x,-u,k(n*M)*x]},r=g*2*I(1,Math.round(c/g/2)),v=(n,i)=>{const l=(h,u)=>{const x=p(h),b=1-E(1-u,1);return i?x+(1-x)*(1-T((1-b)*Math.PI/2))*0+(1-x)*b:x*(1-b)};e.sheet(n,P.egg,r,q(m),(h,u)=>a(h,l(h,u),0),{n:(h,u)=>f(h,l(h,u))}),e.sheet(n,P.egg,r,q(m),(h,u)=>a(h,l(h,u),y),{n:(h,u)=>f(h,l(h,u)),flip:!0}),e.sheet(n,P.egg,r,[0,1],(h,u)=>a(h,p(h),y*u),{n:()=>[0,i?-1:1,0]})};v("eggBase",!1),v("eggTop",!0);for(const[n,i]of[["chip1",.017],["chip2",.012]]){const l=e.n,h=S(n),u=[[-i,0,-i*.6],[i,.002,-i*.5],[.1*i,0,i]];for(const x of[1,-1])for(const b of u)e.vertex([b[0],b[1]+x*.002,b[2]],[0,x,0],h,P.egg,0,0);e.tri(l,l+1,l+2),e.tri(l+3,l+4,l+5)}}function qt(e,o=!1){const t=new yt;return Ce(t,"L",e),Ce(t,"R",e),bt(t,e),Se(t,"branchA",ne.main.r0,ne.main.r1,Z.branchA,e),Se(t,"branchB",ne.side.r0,ne.side.r1,Z.branchB,e),Ae(t,"budA",P.bud,ne.main.bud,F(26*e)),Ae(t,"budB",P.bud,ne.side.bud,F(22*e)),_e(t,"L",e),_e(t,"R",e),zt(t,e),o||kt(t,e),t}export{ie as B,le as D,yt as K,Nt as L,P as M,Ot as a,Ft as b,Mt as d,Bt as f,Rt as l,qt as m,Et as p,At as s};
