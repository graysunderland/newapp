import{i as u,V as m,h as x,b as w}from"./Object3D-Xf-46B0-.js";import{b as r,a as p,H as y}from"./moods-BduLFXc2.js";import{l as s}from"./layout-DddpZL_S.js";import{V as v}from"./RawShaderMaterial-B2f154uM.js";import{D as b}from"./DataTexture-KnpT-aOc.js";class F extends u{constructor(){super(),this.isGroup=!0,this.type="Group"}}const c=3,f=48,n=s.food*4,$=[0,.33,.12];function E(e,t,i,a,o,l){e[n]=t,e[n+1]=i,e[n+2]=a,e[n+3]=o,e[n+4]=l[0],e[n+5]=l[1],e[n+6]=l[2]}const d=e=>Number.isInteger(e)?e+".":String(e),T=(e,t)=>`vec3(dot(T(${e*4}), vec4(${t.map(d).join(", ")}, 1.)), dot(T(${e*4+1}), vec4(${t.map(d).join(", ")}, 1.)), dot(T(${e*4+2}), vec4(${t.map(d).join(", ")}, 1.)))`,z=`
vec3 fits(vec3 c) { return c / max(1., max(c.r, max(c.g, c.b))); }
#ifdef LIT
uniform vec4 balls[${c}], swallowed, dream[${f/2}], dreaming;
uniform vec3 hues[${c}], gulp, dreamt;
uniform sampler2D prints, rubbed;
uniform vec4 marks[3];
uniform vec2 dirty; uniform vec3 fade;
vec2 grime(vec2 g, vec2 dx, vec2 dy) {
  if (dirty.x <= .001) return vec2(0.);
  const vec2 big = vec2(${d(p.w)}, ${d(p.h)}); vec2 uv = g / big + .5; if (uv != clamp(uv, 0., 1.)) return vec2(0.);
  const vec2 cut = vec2(1., 708. / 1024.); vec4 r = texture(rubbed, uv); dx /= big; dy /= big;
  float a = textureGrad(prints, vec2(uv.x, (316. + 708. * uv.y) / 1024.), dx * cut, dy * cut).r * (1. - r.r) + .13 * r.r * (1. - r.r);
  for (int i = 0; i < 3; i++) {
    float k = abs(marks[i].w); if (k < .004) continue; float c = cos(marks[i].z), s = sin(marks[i].z); vec2 q = mat2(c, -s, s, c) * (g - marks[i].xy) / .30; if (max(abs(q.x), abs(q.y)) > .49) continue;
    a = 1. - (1. - a) * (1. - k * (1. - r.b) * textureGrad(prints, vec2(marks[i].w > 0. ? 158. : 474., 158.) / 1024. + q * (316. / 1024.), dx * big, dy * big).r);
  }
  float n = sin(g.x * 41. + sin(g.y * 57.) * 1.7) * sin(g.y * 47. - sin(g.x * 39.) * 1.9), fog = max(r.g * (1. + .10 * n * (1. - r.g)) - .05, 0.); return vec2(a, (1. - exp(-2.6 * fog * fog)) * 1.06 * (1. - .45 * a)) * dirty.x;
}
float along(vec2 g) {
  float d = 9.; int a = int(dreaming.x), b = int(ceil(dreaming.y));
  for (int i = a; i < b && i < ${f-1}; i++) {
    vec4 q = dream[i >> 1]; vec2 p0 = (i & 1) == 0 ? q.xy : q.zw, p1 = (i & 1) == 0 ? q.zw : dream[(i + 1) >> 1].xy, e = p1 - p0;
    float s = clamp(dot(g - p0, e) / max(dot(e, e), 1e-6), max(dreaming.x - float(i), 0.), min(dreaming.y - float(i), 1.)); d = min(d, length(g - p0 - e * s));
  }
  return d;
}
#endif
`,L=`
#ifdef LIT
    vec2 mess = grime(vL.xy - vec2(0., ${d(y.y)}), lx.xy, ly.xy); w += mess.x * .010 + mess.y * .05; g -= L.xy / max(L.z, .3) * .022 * dirty.y;
#endif
`,k=`
#ifdef LIT
    if (dreaming.w > .002) {
      float d = along(g), r = dreaming.z, tip = 0.;
      { int i = int(dreaming.y); vec4 q = dream[min(i, ${f-1}) >> 1], z = dream[min(i + 1, ${f-1}) >> 1]; vec2 p = mix((i & 1) == 0 ? q.xy : q.zw, (i & 1) == 0 ? z.zw : z.xy, fract(dreaming.y)); tip = exp(-length(g - p) * 16.) * step(dreaming.y, ${d(f-1.01)}); }
      float line = clamp(.5 - (d - r) / max(w, .004), 0., 1.), glow = exp(-max(d - r, 0.) * 15.);
      col += dreamt * (glow * .42 + tip * .5) * dreaming.w; col = mix(col, mix(dreamt, vec3(1.), .30 + .6 * tip), line * dreaming.w);
    }
    {
      vec3 here = vP + vec3(T(${s.spot}).x, 0., T(${s.spot}).y);
      for (int i = 0; i < ${c}; i++) {
        float k = balls[i].w; if (k <= .002) continue;
        vec3 o = balls[i].xyz - here; float b = dot(o, R); if (b <= 0.) continue;
        float miss = length(o - R * b), r = .15; vec3 hue = hues[i];
        col += F * k * (hue * 2.2 * exp(-max(miss - r, 0.) * 7.) + mix(hue, vec3(1.), .6) * 7. * smoothstep(r * 1.08, r * .72, miss));
      }
    }
    if (swallowed.w > .002) { vec3 l = swallowed.xyz - vP; col += gulp * swallowed.w * .55 * exp(-dot(l, l) * 9.); }
    float pane = 0.;
    if (dirty.y > .01) {
      const vec3 to = vec3(-.4714, .4243, .7731), side = vec3(.8538, 0., .5206), top = vec3(.2209, .9055, -.3623);
      float d = dot(R, to); vec2 p = vec2(dot(R, side), dot(R, top)) / max(d, .05), e = abs(p) - vec2(.30, .36), q = min(e, vec2(0.)); float z = fwidth(p.x) + .006;
      pane = step(0., d) * (1. - smoothstep(-z, z, max(e.x, e.y))) * smoothstep(.012 - z, .012 + z, abs(p.x)) * smoothstep(.012 - z, .012 + z, abs(p.y + .05));
      col += pane * F * mix(1.25, .28 * (1. - hush), night) * dirty.y * (1. - .85 * mess.x) * (1. - mess.y) * vec3(.93, .97, 1.);
    }
    if (mess.x + mess.y > .002) {
      float air = full * o.x * mix(1., .09, night) * (1. - .8 * hush), over = box(R, 1.1) * mix(1., .16, night) * (1. - .8 * hush); vec3 through = c0.rgb * glow, near = vec3(0.);
      { vec3 here = vP + vec3(T(${s.spot}).x, 0., T(${s.spot}).y); for (int i = 0; i < ${c}; i++) { vec3 l = balls[i].xyz - here; near += hues[i] * balls[i].w * .10 / (.12 + dot(l, l)); } }
      col = mix(col, vec3(.235, .24, .25) * (.16 + .55 * air + .95 * over) + through * .34 + near, clamp(mess.x * .90, 0., 1.));
      col = mix(col, vec3(.44, .45, .47) * (.20 + .60 * air + .60 * over) + through * .60 + near, clamp(mess.y * .84, 0., 1.));
    }
#endif
`,q=`
  vec4 fed = T(${s.food});
  if (fed.w > .002) {
    vec3 hue = T(${s.food+1}).rgb;
    if (m == 0 && (vI.w == ${r("body")} || vI.w == ${r("pelvis")})) {
      float top = mix(.055, .60, fed.x) + vL.x * fed.y + vL.z * fed.z, deep = top - vL.y, heart = nv * nv;
      float in_ = smoothstep(-.045, .075, deep), e = fed.w * (in_ * mix(.66, 1.12, heart) + (1. - in_) * .46 * exp(min(deep, 0.) * 8.));
      float hot = in_ * heart * smoothstep(0., .22, deep) * smoothstep(.0, .5, fed.w);
      vec3 lamp = mix(hue, mix(hue, vec3(1.), .80), hot * .86) * (.90 + .10 * full);
      col = mix(col, lamp, clamp(e, 0., .97));
      vec2 q = (vL.xy - vec2(fed.y * .1, .325)) / vec2(.175, .150); float last = exp(-dot(q, q)) * smoothstep(.0, .16, vL.z) * (1. - smoothstep(.12, .34, fed.x)) * fed.w;
      col = mix(col, mix(hue, vec3(1.), .55 * last), clamp(last * 1.25, 0., .95));
    } else if (m != 2) {
      vec3 l = ${T(r("body"),$)} - vP; float d = dot(l, l), k = fed.w * (.25 + .75 * fed.x) * max(dot(N, l) / sqrt(d + 1e-5) * .75 + .25, 0.) * .055 / (.05 + d);
      col = fits(col + (m == 0 || m == 6 ? c * 1.5 : c + vec3(.05)) * hue * k * mix(.8, 1.35, night));
    }
  }
#ifdef LIT
  if (swallowed.w > .002) {
    vec3 l = swallowed.xyz - vP; float d = dot(l, l), k = swallowed.w * exp(-d * 13.);
    if (m == 0) col = mix(col, mix(gulp, vec3(1.), .7 * smoothstep(.55, 1., k)), clamp(k * 1.5, 0., .95)); else if (m != 2) col += gulp * k * .30;
  }
  {
    vec3 here = vP + vec3(T(${s.spot}).x, 0., T(${s.spot}).y), more = vec3(0.), wet = vec3(0.);
    for (int i = 0; i < ${c}; i++) {
      if (balls[i].w <= .002) continue;
      vec3 l = balls[i].xyz - here; float d = dot(l, l), far = sqrt(d + 1e-5); l /= far;
      float e = balls[i].w * .20 / (.05 + d * (1. + 1.6 * d)), round = clamp((dot(N, l) + .30) / 1.30, 0., 1.);
      more += hues[i] * e * round * round; wet += hues[i] * e * pow(max(dot(R, l), 0.), 9.);
    }
    if (m == 0 || m == 6) col = fits(col + c * more * mix(.62, .62, night)); else if (m != 2) col += c * more + wet * mix(.085, .11, night) + more * .012;
  }
#endif
`,I=`
#ifdef LIT
  { bool paw = (vI.w >= ${r("palmL")} && vI.w <= ${r("finger2L")}) || (vI.w >= ${r("palmR")} && vI.w <= ${r("finger2R")}); float line = paw ? fade.z : fade.x; if (sheet.x > 0. && line > 0.) { float a = (1. - look.y) * smoothstep(0., 1., (gl_FragCoord.y - line) * fade.y); colour = vec4((encode(col) + grain(gl_FragCoord.xy) / 255.) * a, a); return; } }
#endif
`;function S(e){const t=(o,l,g=!1)=>{e.includes(o)||console.warn(`The stage has changed. The front page can't find where to put its lights (“${o.slice(0,40)}”).`),e=e.replace(o,()=>g?o+l:l+o)};t(`void main() {
  row = vI.x;`,z),t("/* Its left eye is on the viewer's right. */",L),t("vec4 wet = T(",k);const i=e.indexOf(`#ifndef PAGE
  /* A ball of light.`),a=e.indexOf("#endif",i);return i<0||a<0?console.warn("The stage has changed. The front page can’t find its ball of light."):e=e.slice(0,i)+q+e.slice(a+6),t("/* On a page there is nothing behind it but the page. */",I),t("vec3(.93) * (.80 + .22 * full)"," * (1. - .47 * hush)",!0),e}function V(e){const t=(o,l)=>{e.includes(o)||console.warn(`The stage has changed. The front page can’t find a light on its floor (“${o.slice(0,40)}”).`),e=e.replace(o,`${o}
#ifdef LIT
 * ${l}
#endif
`)};t("vec3(.95, .98, 1.04) * .040",".62"),t("lands(vP, vec3(0., 1., 0.), vAt, vWay) * .20",".10");const i="light *= edge * vO.z;";e.includes(i)||console.warn("The stage has changed. The front page can’t keep the light on its floor off the words."),e=e.replace(i,"light *= edge * vO.z * (1. - smoothstep(-.30, .34, vP.z - vHere.y));");const a="mix(.3, .675, vUp)";return e.includes(a)||console.warn("The stage has changed. The front page can’t find where a shadow ends."),e=e.replace(a,"mix(.3, .675, min(vUp, 1.))"),e.replace("uniform float night, hush;",`uniform float night, hush;
#ifdef LIT
uniform float bare;
#endif`).replace("  colour = shade;",`#ifdef LIT
  shade *= 1. - bare;
#endif
  colour = shade;`)}const h=()=>new v(0,0,0,0),A=()=>{const e=new b(new Uint8Array(4),2,2,w);return e.needsUpdate=!0,e};class _{balls=Array.from({length:c},h);hues=Array.from({length:c},()=>new m(1,1,1));swallowed=h();gulp=new m(1,1,1);dream=Array.from({length:f/2},()=>new v);dreaming=new v(0,0,.012,0);dreamt=new m(1,1,1);dirty=new x;marks=Array.from({length:3},h);foot={y:0,over:1,paws:0};bare=0;fade=new m;none=A();uniforms={balls:{value:this.balls},hues:{value:this.hues},swallowed:{value:this.swallowed},gulp:{value:this.gulp},dream:{value:this.dream},dreaming:{value:this.dreaming},dreamt:{value:this.dreamt},dirty:{value:this.dirty},marks:{value:this.marks},fade:{value:this.fade},bare:{value:0},prints:{value:this.none},rubbed:{value:this.none}};glass(t,i){this.uniforms.prints.value=t??this.none,this.uniforms.rubbed.value=i??this.none}ready(t,i){const a=this.foot;this.fade.set(a.y?(t-a.y)*i:0,1/(a.over*i),a.paws?(t-a.paws)*i:0),this.uniforms.bare.value=this.bare}off(){for(const t of this.balls)t.w=0;for(const t of this.marks)t.w=0;this.swallowed.w=this.dreaming.w=this.foot.y=this.foot.paws=this.bare=0,this.dirty.set(0,0),this.glass(null,null)}}export{c as B,f as D,F as G,_ as L,V as d,S as l,E as s};
