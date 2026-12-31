import{h as T,V as g,b as z}from"./Object3D-CDZly2o2.js";import{b as n,a as y,H as L}from"./moods-BduLFXc2.js";import{l as s}from"./layout-DddpZL_S.js";import{V as p,a as k}from"./RawShaderMaterial-CraJVzna.js";import{D as I}from"./DataTexture-BPbAyyC6.js";class _ extends T{constructor(){super(),this.isGroup=!0,this.type="Group"}}const d=3,m=48,r=s.food*4,q=[0,.33,.12];function j(t,e,o,i,c,a){t[r]=e,t[r+1]=o,t[r+2]=i,t[r+3]=c,t[r+4]=a[0],t[r+5]=a[1],t[r+6]=a[2]}const l=t=>Number.isInteger(t)?t+".":String(t),A=(t,e)=>`vec3(dot(T(${t*4}), vec4(${e.map(l).join(", ")}, 1.)), dot(T(${t*4+1}), vec4(${e.map(l).join(", ")}, 1.)), dot(T(${t*4+2}), vec4(${e.map(l).join(", ")}, 1.)))`,R=`
/*
 * Colored light on something that's already as bright as it goes. Nothing on a white page can get any brighter, so the camera does what cameras do: it turns down until
 * it fits, and what's left is the color.
 */
vec3 fits(vec3 c) { return c / max(1., max(c.r, max(c.g, c.b))); }
#ifdef LIT
uniform vec4 balls[${d}], swallowed, dream[${m/2}], dreaming;
uniform vec3 hues[${d}], gulp, dreamt;
uniform sampler2D prints, rubbed;
uniform vec4 marks[3];
uniform vec2 dirty; uniform vec3 fade;
/*
 * What's on its glass at g: x is how much grease, y is its own breath. Rubbing pushes some of it aside, so there's a little more along both edges of where a finger went. The
 * prints that turned up later are cut out of the bottom of the same picture. dx and dy are how far a pixel is, so a ridge that's too thin to see turns gray instead of shimmering.
 */
vec2 grime(vec2 g, vec2 dx, vec2 dy) {
  if (dirty.x <= .001) return vec2(0.);
  const vec2 big = vec2(${l(y.w)}, ${l(y.h)}); vec2 uv = g / big + .5; if (uv != clamp(uv, 0., 1.)) return vec2(0.);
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
  for (int i = a; i < b && i < ${m-1}; i++) {
    vec4 q = dream[i >> 1]; vec2 p0 = (i & 1) == 0 ? q.xy : q.zw, p1 = (i & 1) == 0 ? q.zw : dream[(i + 1) >> 1].xy, e = p1 - p0;
    float s = clamp(dot(g - p0, e) / max(dot(e, e), 1e-6), max(dreaming.x - float(i), 0.), min(dreaming.y - float(i), 1.)); d = min(d, length(g - p0 - e * s));
  }
  return d;
}
#endif
`,P=`
#ifdef LIT
    vec2 mess = grime(vL.xy - vec2(0., ${l(L.y)}), lx.xy, ly.xy); w += mess.x * .010 + mess.y * .05; g -= L.xy / max(L.z, .3) * .022 * dirty.y;
#endif
`,G=`
#ifdef LIT
    if (dreaming.w > .002) {
      float d = along(g), r = dreaming.z, tip = 0.;
      { int i = int(dreaming.y); vec4 q = dream[min(i, ${m-1}) >> 1], z = dream[min(i + 1, ${m-1}) >> 1]; vec2 p = mix((i & 1) == 0 ? q.xy : q.zw, (i & 1) == 0 ? z.zw : z.xy, fract(dreaming.y)); tip = exp(-length(g - p) * 16.) * step(dreaming.y, ${l(m-1.01)}); }
      float line = clamp(.5 - (d - r) / max(w, .004), 0., 1.), glow = exp(-max(d - r, 0.) * 15.);
      col += dreamt * (glow * .42 + tip * .5) * dreaming.w; col = mix(col, mix(dreamt, vec3(1.), .30 + .6 * tip), line * dreaming.w);
    }
    {
      /* The lights near it are in there too, the right way round for a mirror. */
      vec3 here = vP + vec3(T(${s.spot}).x, 0., T(${s.spot}).y);
      for (int i = 0; i < ${d}; i++) {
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
      { vec3 here = vP + vec3(T(${s.spot}).x, 0., T(${s.spot}).y); for (int i = 0; i < ${d}; i++) { vec3 l = balls[i].xyz - here; near += hues[i] * balls[i].w * .10 / (.12 + dot(l, l)); } }
      col = mix(col, vec3(.235, .24, .25) * (.16 + .55 * air + .95 * over) + through * .34 + near, clamp(mess.x * .90, 0., 1.));
      col = mix(col, vec3(.44, .45, .47) * (.20 + .60 * air + .60 * over) + through * .60 + near, clamp(mess.y * .84, 0., 1.));
    }
#endif
`,D=`
  /* What it has eaten. Its front lets it through, the way a hand does over a torch: nearly white where there's most of it, and all color where it runs out. */
  vec4 fed = T(${s.food});
  if (fed.w > .002) {
    vec3 hue = T(${s.food+1}).rgb;
    if (m == 0 && (vI.w == ${n("body")} || vI.w == ${n("pelvis")})) {
      float top = mix(.055, .60, fed.x) + vL.x * fed.y + vL.z * fed.z, deep = top - vL.y, heart = nv * nv;
      float in_ = smoothstep(-.045, .075, deep), e = fed.w * (in_ * mix(.66, 1.12, heart) + (1. - in_) * .46 * exp(min(deep, 0.) * 8.));
      float hot = in_ * heart * smoothstep(0., .22, deep) * smoothstep(.0, .5, fed.w);
      vec3 lamp = mix(hue, mix(hue, vec3(1.), .80), hot * .86) * (.90 + .10 * full);
      col = mix(col, lamp, clamp(e, 0., .97));
      /* Nearly nothing left: one small spot, right in the middle of it. */
      vec2 q = (vL.xy - vec2(fed.y * .1, .325)) / vec2(.175, .150); float last = exp(-dot(q, q)) * smoothstep(.0, .16, vL.z) * (1. - smoothstep(.12, .34, fed.x)) * fed.w;
      col = mix(col, mix(hue, vec3(1.), .55 * last), clamp(last * 1.25, 0., .95));
    } else if (m != 2) {
      vec3 l = ${A(n("body"),q)} - vP; float d = dot(l, l), k = fed.w * (.25 + .75 * fed.x) * max(dot(N, l) / sqrt(d + 1e-5) * .75 + .25, 0.) * .055 / (.05 + d);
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
    for (int i = 0; i < ${d}; i++) {
      if (balls[i].w <= .002) continue;
      vec3 l = balls[i].xyz - here; float d = dot(l, l), far = sqrt(d + 1e-5); l /= far;
      float e = balls[i].w * .20 / (.05 + d * (1. + 1.6 * d)), round = clamp((dot(N, l) + .30) / 1.30, 0., 1.);
      more += hues[i] * e * round * round; wet += hues[i] * e * pow(max(dot(R, l), 0.), 9.);
    }
    if (m == 0 || m == 6) col = fits(col + c * more * mix(.62, .62, night)); else if (m != 2) col += c * more + wet * mix(.085, .11, night) + more * .012;
  }
#endif
`,O=`
#ifdef LIT
  { bool paw = (vI.w >= ${n("palmL")} && vI.w <= ${n("finger2L")}) || (vI.w >= ${n("palmR")} && vI.w <= ${n("finger2R")}); float line = paw ? fade.z : fade.x; if (sheet.x > 0. && line > 0.) { float a = (1. - look.y) * smoothstep(0., 1., (gl_FragCoord.y - line) * fade.y); colour = vec4((encode(col) + grain(gl_FragCoord.xy) / 255.) * a, a); return; } }
#endif
`;function b(t,e,o){let i=t;const c=[];return o((a,h,f=!1)=>{i.includes(a)||c.push(a),i=i.replace(a,()=>f?a+h:h+a)},(a,h,f,$)=>{const v=i.indexOf(h),x=v<0?v:i.lastIndexOf(a,v),w=i.indexOf(f,v);x<0||w<0?c.push(h):i=i.slice(0,x)+$+i.slice(w+f.length)}),c.length?(console.warn(`The stage has changed. The front page can't find where to put ${e}: ${c.map(a=>`“${a.trim().slice(0,40)}”`).join(", ")}.`),t):i}const B=t=>b(t,"its lights",(e,o)=>{e(`void main() {
  row = vI.x;`,R),e("vec2 pr = g - e1.yz",P),e("vec4 wet = T(",G),o("#ifndef PAGE","vec4 lamp = T(","#endif",D),e("if (sheet.x > 0.) { float a = 1. - look.y;",O),e("vec3(.93) * (.80 + .22 * full)"," * (1. - .47 * hush)",!0)}),C=t=>b(t,"the lights on its floor",(e,o)=>{e("vec3(.95, .98, 1.04) * .040",`
#ifdef LIT
 * .62
#endif
`,!0),e("lands(vP, vec3(0., 1., 0.), vAt, vWay) * .20",`
#ifdef LIT
 * .10
#endif
`,!0),e("light *= edge * vO.z"," * (1. - smoothstep(-.30, .34, vP.z - vHere.y))",!0),o("mix(.3, .675, vUp)","mix(.3, .675, vUp)","vUp)","mix(.3, .675, min(vUp, 1.))"),e("uniform float night, hush;",`
#ifdef LIT
uniform float bare;
#endif`,!0),e("  colour = shade;",`#ifdef LIT
  shade *= 1. - bare;
#endif
`)}),u=()=>new p(0,0,0,0),F=()=>{const t=new I(new Uint8Array(4),2,2,z);return t.needsUpdate=!0,t};class H{balls=Array.from({length:d},u);hues=Array.from({length:d},()=>new g(1,1,1));swallowed=u();gulp=new g(1,1,1);dream=Array.from({length:m/2},()=>new p);dreaming=new p(0,0,.012,0);dreamt=new g(1,1,1);dirty=new k;marks=Array.from({length:3},u);foot={y:0,over:1,paws:0};bare=0;fade=new g;none=F();uniforms={balls:{value:this.balls},hues:{value:this.hues},swallowed:{value:this.swallowed},gulp:{value:this.gulp},dream:{value:this.dream},dreaming:{value:this.dreaming},dreamt:{value:this.dreamt},dirty:{value:this.dirty},marks:{value:this.marks},fade:{value:this.fade},bare:{value:0},prints:{value:this.none},rubbed:{value:this.none}};glass(e,o){this.uniforms.prints.value=e??this.none,this.uniforms.rubbed.value=o??this.none}ready(e,o){const i=this.foot;this.fade.set(i.y?(e-i.y)*o:0,1/(i.over*o),i.paws?(e-i.paws)*o:0),this.uniforms.bare.value=this.bare}off(){for(const e of this.balls)e.w=0;for(const e of this.marks)e.w=0;this.swallowed.w=this.dreaming.w=this.foot.y=this.foot.paws=this.bare=0,this.dirty.set(0,0),this.glass(null,null)}}export{d as B,m as D,_ as G,H as L,C as d,B as l,j as s};
