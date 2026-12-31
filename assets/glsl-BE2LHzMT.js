import{l as e,B as a,R as z,S as u,N as $}from"./layout-DddpZL_S.js";import{C as w,b as i,E as y,D as k,L as l,H as h,a as n,B as T}from"./moods-BduLFXc2.js";const q=w.map(t=>t==="body"||["neck","pelvis"].includes(t)?0:/^(thigh|shin)/.test(t)?t.endsWith("L")?9:10:t.startsWith("foot")?t.endsWith("L")?11:12:["head","face","antenna","branchA","branchB","budA","budB"].includes(t)?1:k.includes(t)?t.endsWith("L")?2:3:t==="ball"||t.startsWith("egg")||t.startsWith("chip")?4:t==="cup"||t==="stand"?5:t==="cup2"?6:t==="wall"?7:8),o=t=>Number.isInteger(t)?t+".":String(t),L={body:0,head:1,upperL:2,foreL:2,handL:2,upperR:3,foreR:3,handR:3,ball:4,cup:5,cup2:6,wall:7,lamp:8,thighL:9,shinL:9,footL:11,thighR:10,shinR:10,footR:12},r=["shinL","shinR","footL","footR"],c=["upperL","upperR","foreL","foreR"],R={0:r,1:[...r,"thighL","thighR"],2:[...r,"upperR"],3:[...r,"upperL"],9:[...c,"footR"],10:[...c,"footL"],11:c,12:c},d=(t,s=R[t]??[])=>Object.keys(a).reduce((x,m)=>L[m]===t||s.includes(m)?x:x|1<<a[m],0),N=~["cup","cup2","wall","lamp"].reduce((t,s)=>t|1<<a[s],0),g=`
#ifdef PAGE
#define ONLY(x) ((x) & ${N})
#else
#define ONLY(x) (x)
#endif
`,v=`
precision highp float;
precision highp int;
uniform highp sampler2D pose;
int row;
#define T(x) texelFetch(pose, ivec2(x, row), 0)
const vec3 KEY = vec3(-.302, .889, .343);
`,f=`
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
  for (int i = 0; i < ${e.count}; i++) {
    if ((see >> i & 1) == 0) continue;
    vec4 a = T(${e.blocks} + i * 2);
    if (a.w <= 0.) continue;
    vec4 b = T(${e.blocks} + 1 + i * 2);
    float s, k;
    if (i < 2) {
      /* Body and head are stretched balls: measure in a space where they are round. */
      vec3 q = a.w / b.xyz, v = (a.xyz - p) * q;
      s = hides(v, normalize(n / q), a.w);
      k = covers(vec3(0.), normalize(KEY * q), .435, v, vec3(0.), a.w);
    }
#ifndef PAGE
    else if (i == ${a.wall}) {
      if (!ground && p.y > a.y) continue;
      vec2 d = abs(p.xz - a.xz) - b.xz; float e = length(max(d, 0.)), t = max(a.y - p.y, 0.), run = b.z / (b.z + e * .7);
      s = .5 * (1. - e / sqrt(e * e + t * t + 1e-5)) * run * (ground ? 1. : max(0., -sign(p.x - a.x) * n.x));
      k = ground ? .55 * run * pow(clamp(1. - e / (t * .62 + .02), 0., 1.), 2.) : 0.;
    } else if (i == ${a.cup} || i == ${a.cup2}) {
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
  vec4 at = T(${e.blocks}), size = T(${e.blocks+1});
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
`,p=`
vec3 eyes() {
  vec4 l = T(${e.face+1}), r = T(${e.face+3});
  return T(${e.face}).rgb * T(${e.gaze}).w * (.45 + .55 * clamp((l.x * l.y + r.x * r.y) * ${o(+(.5/(y.w*y.h)).toFixed(3))}, 0., 1.));
}
/* The middle of its glass, and which way that faces. */
void glass(out vec3 at, out vec3 way) {
  vec4 a = T(${i("head")*4}), b = T(${i("head")*4+1}), c = T(${i("head")*4+2});
  vec4 q = vec4(0., ${o(h.y-.08)}, ${o(h.z+h.d/2)}, 1.);
  at = vec3(dot(a, q), dot(b, q), dot(c, q)); way = vec3(a.z, b.z, c.z);
}
/* How much of that light lands at p, which faces n. */
float lands(vec3 p, vec3 n, vec3 at, vec3 way) { vec3 l = at - p; float d = dot(l, l); l /= sqrt(d + 1e-5); return max(dot(n, l) * .8 + .2, 0.) * max(-dot(l, way) + .42, 0.) * .7 / (.30 + d); }
vec3 bud(int b) { return vec3(T(b * 4).w, T(b * 4 + 1).w, T(b * 4 + 2).w); }
`,b=`
uniform vec4 sheet;
vec4 place(vec4 at) {
  if (sheet.x <= 0.) return at;
  vec4 g = T(${e.page});
  return vec4((at.xy - sheet.yz * at.w) * g.z + g.xy * at.w, at.z * sheet.x + at.w * ((2. * g.w + 1.) * sheet.x - 1.), at.w);
}
`,P=`
${v}
uniform mat4 view, lens;
uniform vec3 eye;
uniform float night;
uniform vec3 budColour;
${b}
${p}
in vec3 position, normal;
in vec4 tag;
/* What it lights itself with at night: its eyes on its paws, its buds on the top of its head. */
out vec3 vG;
out vec3 vP, vN, vL, vE;
flat out ivec4 vI;
flat out vec2 vX;
flat out vec3 vEye;
const int FAMILY[${w.length}] = int[](${q.join(",")}), SEES[13] = int[](${Array.from({length:13},(t,s)=>d(s)).join(",")});
${g}
/* Shadows this soft are worked out at the corners of its triangles, and nobody can tell. At every pixel they would be most of what a robot costs. */
out vec3 vO;
${f}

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
    int o = way == 3 ? ${e.branchA} : ${e.branchB};
    vec4 a = T(o), c = T(o + 1), d = T(o + 2); vec3 s = vec3(a.w, c.w, 0.);
    float t = p.y, u = 1. - t;
    vec3 at = u * u * u * s + 3. * u * u * t * a.xyz + 3. * u * t * t * c.xyz + t * t * t * d.xyz;
    vec3 go = normalize(u * u * (a.xyz - s) + 2. * u * t * (c.xyz - a.xyz) + t * t * (d.xyz - c.xyz));
    vec3 x = normalize(cross(go, vec3(0., 0., 1.))), z = cross(x, go);
    n = x * normal.x + z * normal.z;
    p = at + (x * position.x + z * position.z) * (d.w > 0. ? d.w : 1.);
  }
  vec4 q = vec4(p, 1.), spot = T(${e.spot}); float rise = T(${e.look}).z;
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
    vec3 at, way; glass(at, way); vec4 look = T(${e.look});
    if (vI.z != 1) vG = eyes() * lands(vP, N, at, way) * .62;
    for (int i = 0; i < 2; i++) { vec3 l = bud(i == 0 ? ${i("budA")} : ${i("budB")}) - vP; float d = dot(l, l); vG += budColour * (i == 0 ? look.x : look.w) * max(dot(N, l) / sqrt(d + 1e-5), 0.) * .030 / (.03 + d); }
  }
  gl_Position = place(lens * view * vec4(vP.x + spot.x, vP.y * rise, vP.z + spot.y, 1.));
  /* Two of them in the same place, and this one's behind the other, whichever way they lean. It looks just the same from there. */
  gl_Position.z += spot.z * gl_Position.w;
}
`,A=`
${v}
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
${f}

/* A robot has it from its corners. The things round it have long flat sides with no corners where it matters, so theirs is worked out here. */
vec2 open(vec3 p, vec3 n, int own, bool ground) {
  if (own < 4 || own > 8) return vO.xy;
  int see = 0; for (int i = 0; i < ${e.count}; i++) if (int(T(${e.blocks} + 1 + i * 2).w) != own) see |= 1 << i;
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
/*
 * Crying. First an eye fills from the bottom, like a glass, and leans over its own edge. Past a third of the way it runs: a wet line from under each eye to the bottom
 * of the glass, and fat drops that hang, let go and slide down it. p is from the middle of the eye, e and k are that eye (see eye2), n is how much, t a clock.
 * What comes back is how far it is from a drop, how wet the line is, and how high the water stands in the eye.
 */
vec3 cry(vec2 p, vec4 e, vec4 k, float n, float t, float side) {
  bool shut = k.x > 2.5; float low = e.w - (shut ? e.y * .62 + .012 : e.y), from = e.x * (shut ? .5 : .16), run = smoothstep(.3, .6, n), full = smoothstep(0., .28, n);
  vec2 q = vec2(p.x - from, p.y - low); float way = low + .345, u = clamp(-q.y / way, 0., 1.), d = shut ? 9. : length(q / vec2(1.7, 1.)) - .021 * full;
  float line = abs(q.x - .04 * u * u) - (.006 + .009 * n) * run;
  for (int i = 0; i < 3; i++) {
    float k3 = run * smoothstep(.22 * float(i), .22 * float(i) + .3, n), a = fract(t * .42 + float(i) * .333 + side * .19), s = smoothstep(.18, 1., a); s *= s; float r = (.017 + .012 * n) * k3 * smoothstep(0., .2, a) * (1. - .3 * s);
    if (r > .0035) d = min(d, drop(q - vec2(.04 * s * s, .004 - way * s), r, r * mix(1.25, 2.1, smoothstep(.1, .4, a))));
  }
  return vec3(d, q.y < 0. ? line : 9., low + 2. * e.y * .40 * full + .0055 * sin(p.x * 58. + t * 5.) * full);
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
${z}
void main() {
  row = vI.x; int m = vI.y;
  vec3 V = normalize(vEye - vP), N = normalize(vN);
  vec4 look = T(${e.look});
  float nv = clamp(dot(N, V), 0., 1.), tint = vX.x, green = vI.w == ${i("budB")} ? look.w : look.x;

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
  else if (m == 11) { c = T(${e.face+7}).w > .5 ? T(${e.face+8}).rgb : vec3(.0070, .0077, .0090); rough = .5; shine = .035; }
  /* Its footprint, raised on both soles. The other foot has it the other way round. */
  vec3 ax = dFdx(vP), ay = dFdy(vP), lx = dFdx(vL), ly = dFdy(vL);
  if (m == 11 && (vI.w == ${i("footL")} || vI.w == ${i("footR")}) && T(${e.born}).x > 0.) {
    vec2 mm = vec2(vI.w == ${i("footL")} ? ${o(u.x/(l.foot.wide*.95/2))} : ${o(-22.5/(l.foot.wide*.95/2))}, ${o(u.y/(l.foot.long*.965/2))}), at = vec2(vL.x, vL.z - ${o(l.foot.ahead)}) * mm, sx = lx.xz * mm, sy = ly.xz * mm;
    vec4 up = T(${e.born}); for (int i = 0; i < ${$/4}; i++) sole[i] = T(${e.born+1} + i);
    /* How many mm a pixel is here. A ridge under two and a half pixels would only shimmer, so by then it has gone. */
    float w = max(length(sx), length(sy)), see = smoothstep(2.5, 3.8, 2. * sole[0].y / w), soft = 11.;
    /* It comes up from the middle outwards. Each ridge starts as a thread and fills out. */
    float a = smoothstep(0., 1., (up.x * (sole[1].z + soft) - length(at - sole[1].xy)) / soft), thin = (1. - a) * (sole[0].y + .8);
    vec3 before = up.y > .5 ? c : vec3(.0070, .0077, .0090), own = dot(c, vec3(1.)) < .06 ? vec3(.05, .052, .056) : c;
    if (see > 0. && a > 0.) {
      float e = max(.3, w * .6), h = soleRidge(at) - thin, hx = soleRidge(at + vec2(e, 0.)) - thin, hy = soleRidge(at + vec2(0., e)) - thin, r = 1.3 + w * .5;
      vec3 z = vec3(h, hx, hy); z = smoothstep(vec3(-.5 - w * .5), vec3(r), z);
      vec2 g = (z.yz - z.x) / e * see * ${o(1.5/150)};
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

  if (T(${e.spot}).z > 0.) {
    /*
     * One that's kept behind another one has no colour and no face. It's grey from head to foot, so whatever's sticking out can't be the other one's: as far from
     * the page as it is from a white shell, by day and by night. It stands in the same light, and its edges are drawn the way the white one's are.
     */
    float lamp = pow(clamp((dot(N, KEY) + .10) / 1.02, 0., 1.), 2.7) * o.y;
    col = mix(vec3(.125, .136, .156) * (.45 + 1.25 * full * ao) * (1. - .45 * pow(1. - nv, 2.)), vec3(.352, .371, .407) * (.31 + .28 * lamp + .06 * up) + pow(1. - nv, 3.) * (.2 + .8 * up) * .04, night);
  } else if (m == 2) {
    /* The face. Near-black glass, with the eyes lit just under the surface. */
    vec2 g = vL.xy - vec2(0., ${o(h.y)});
    vec3 L = normalize(vE);
    g -= L.xy / max(L.z, .3) * .008;
    vec4 e1 = T(${e.gaze});
    /* One pixel wide, measured on the glass. Measured on the eye itself it goes wrong in the middle of the arch. */
    vec2 gx = dFdx(g), gy = dFdy(g); float w = max(.8 * sqrt(dot(gx, gx) + dot(gy, gy)), 1e-5);
    vec4 c0 = T(${e.face}), l0 = T(${e.face+1}), l1 = T(${e.face+2}), r0 = T(${e.face+3}), r1 = T(${e.face+4}), mo = T(${e.face+5}), m1 = T(${e.face+6}), ch = T(${e.face+7});
    /* Its left eye is on the viewer's right. */
    vec2 pr = g - e1.yz - vec2(e1.x, 0.), pl = g - e1.yz + vec2(e1.x, 0.); pl.x = -pl.x;
    float dl = eye2(pr, l0, l1), dr = eye2(pl, r0, r1), d = min(dl, dr);
    float mouth = 9., tongue = 9.;
    vec2 mp = g - vec2(m1.x + e1.y * .5, mo.w + e1.z * .5);
    if (mo.x > .5) {
      if (mo.x < 1.5) mouth = pill(mp, vec4(mo.y, mo.z, m1.y, 0.));
      else if (mo.x < 2.5) { /* open: a smile with the lid off. With a curl below nought it's the other way up, and that's a wail or a shout. */
        bool wail = m1.y < 0.; if (wail) mp.y = -mp.y - mo.z;
        vec2 u = vec2(abs(mp.x), mp.y); float top = abs(m1.y) * u.x * u.x / max(mo.y * mo.y, 1e-5);
        vec2 z = vec2(u.x / mo.y, max(top - u.y, 0.) / mo.z); float bowl = (pow(pow(z.x, 2.3) + pow(z.y, 2.3), 1. / 2.3) - 1.) * min(mo.y, mo.z);
        mouth = max(bowl, u.y - top); float r = .012; mouth = mix(mouth, length(max(vec2(bowl, u.y - top) + r, 0.)) + min(max(bowl, u.y - top) + r, 0.) - r, 1.);
        tongue = length((mp - vec2(0., wail ? mo.z * .12 : -mo.z * .98)) / vec2(1.25, 1.)) - mo.z * .5; tongue = max(tongue, mouth + .010);
      } else if (mo.x < 3.5) { vec2 z = mp / vec2(mo.y, mo.z); mouth = (length(z) - 1.) * min(mo.y, mo.z); }
      else { /* a wobble, and how far its ends hang */ mp.y += m1.w * 9. * mp.x * mp.x; mp.y -= sin(mp.x * (62. + 44. * m1.w)) * mo.z * .8; mouth = length(vec2(max(abs(mp.x) - mo.y, 0.), mp.y)) - m1.y; }
    }
    float on = clamp(.5 - d / w, 0., 1.) * e1.w, lips = clamp(.5 - mouth / w, 0., 1.) * e1.w * m1.z, tng = clamp(.5 - tongue / w, 0., 1.) * m1.w * lips;
    /* Its light spills a little on the glass. Measured from a plain oval, so it is as soft under an arch as over it, and only from as much of an eye as its lids leave showing. */
    vec2 ofL = l1.x > .5 ? l0.yw : vec2(max(l0.y * (1. - l1.z - l1.w), .01), l0.w + l0.y * (l1.w - l1.z)), ofR = r1.x > .5 ? r0.yw : vec2(max(r0.y * (1. - r1.z - r1.w), .01), r0.w + r0.y * (r1.w - r1.z));
    vec2 sl = max(vec2(l0.x, ofL.x), vec2(.02 * (1. - smoothstep(.022, .04, ofL.x)))), sr = max(vec2(r0.x, ofR.x), vec2(.02 * (1. - smoothstep(.022, .04, ofR.x)))); if (l1.x > .5) sl = vec2(l0.y); if (r1.x > .5) sr = vec2(r0.y);
    float gl = max(length(max(abs(pr - vec2(0., ofL.y)) - sl * .55, 0.)) - min(sl.x, sl.y) * .5, 0.), gr = max(length(max(abs(pl - vec2(0., ofR.y)) - sr * .55, 0.)) - min(sr.x, sr.y) * .5, 0.);
    float glow = (exp(-gl * 17.) + exp(-gr * 17.) + m1.z * .8 * exp(-max(length(mp - vec2(0., mo.x > 1.5 && mo.x < 2.5 ? -mo.z * .5 : 0.)) - mo.y * .7, 0.) * 19.)) * c0.w * e1.w;
    vec2 cq = vec2(abs(g.x - e1.y * .7) - ch.x, g.y - ch.y - e1.z * .7); float cheek = exp(-dot(cq / vec2(.062, .034), cq / vec2(.062, .034))) * ch.z;
    float F = .042 + .30 * pow(1. - nv, 5.);
    /* It reflects its own hand and the ball as they pass. */
    float seen = 0.;
#ifndef FAR
    for (int i = 3; i < 9; i++) {
      if (i == ${a.upperR}) continue;
      vec4 a = T(${e.blocks} + i * 2); if (a.w <= 0.) continue;
      vec4 b = T(${e.blocks+1} + i * 2);
      seen = max(seen, covers(vP, R, .10, a.xyz, b.xyz - a.xyz, a.w) * (i == 8 ? .1 : 1.));
    }
#endif
    float room = (.012 + .27 * box(R, .55) + .022 * smoothstep(-.05, -.8, R.y) + .10 * pow(1. - nv, 2.)) * (1. - .55 * night);
    col = vec3(.0011, .0012, .0015) + F * mix(room, .17, seen) * mix(.5, 1., o.x) * vec3(.98, 1., 1.03);
    col += c0.rgb * glow * mix(.10, .15, night) + vec3(.95, .16, .22) * cheek;
    /* Its brain, or anything else that is a picture, lit under the same glass. */
    vec4 pic = T(${e.mind});
    if (pic.w > .002) { vec4 b = texture(album, pic.xy + clamp(g / vec2(${o(n.w)}, ${o(n.h)}) + .5, 0., 1.) * pic.z); vec3 l = b.rgb / max(b.a, 1e-4); l = mix(l / 12.92, pow((l + .055) / 1.055, vec3(2.4)), step(.04045, l)); col = mix(col, l, b.a * pic.w); }
    col = mix(col, c0.rgb, max(on, lips)); col = mix(col, vec3(.92, .13, .20), tng);
    vec4 wet = T(${e.face+9});
    if (wet.x > .02) { float t = min(tear(pr, wet.xyz, 0.), tear(pl, wet.xyz, 1.)); col += vec3(.04, .35, .7) * .16 * exp(-max(t, 0.) * 30.) * wet.x; col = mix(col, mix(vec3(.10, .50, .95), vec3(.62, .9, 1.), smoothstep(-.004, -.022, t)), clamp(.5 - t / w, 0., 1.)); }
    if (wet.w > .02) {
      /* The water in its eyes first, then the wet lines, then the drops on top. */
      vec3 q = cry(pr, l0, l1, wet.w, wet.y, 0.), z = cry(pl, r0, r1, wet.w, wet.y, 1.); const vec3 pale = vec3(.62, .9, 1.);
      col = mix(col, pale, clamp(.5 - dl / w, 0., 1.) * step(l1.x, .5) * clamp(.5 + (q.z - pr.y) / w, 0., 1.) * .92 * e1.w); col = mix(col, pale, clamp(.5 - dr / w, 0., 1.) * step(r1.x, .5) * clamp(.5 + (z.z - pl.y) / w, 0., 1.) * .92 * e1.w);
      col = mix(col, vec3(.16, .52, .95), clamp(.5 - min(q.y, z.y) / w, 0., 1.) * .62 * smoothstep(.3, .45, wet.w));
      float t = min(q.x, z.x); col += vec3(.04, .35, .7) * .13 * exp(-max(t, 0.) * 34.) * wet.w; col = mix(col, mix(vec3(.10, .50, .95), pale, smoothstep(-.002, -.012, t)), clamp(.5 - t / w, 0., 1.));
    }
#ifndef PAGE
    /* Dust, and the prints your fingers left. It lies on the glass, so what's lit under it is dimmer and softer. */
    float dust = T(${e.food+1}).w;
    if (dust > .002) { float q = dust * texture(dirt, clamp(g / vec2(${o(n.w)}, ${o(n.h)}) + .5, 0., 1.)).r; col = mix(col, vec3(.215, .208, .196) * (.35 + .75 * full * o.x) * mix(1., .16, night) + c0.rgb * glow * .16, q * .86); }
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
      float h = abs(vL.y - ${o(T.seam)}), w = fwidth(vL.y);
      col *= 1. - .42 * (1. - smoothstep(.0012, .0012 + w * 1.2, h)) * min(1., .0036 / w);
    }
    if (m == 9) col = vec3(.93, .925, .91);
    if (night > 0.) {
      /* Its black parts would be lost against a black room, so they go a little grey. The full stop goes the colour of the words it ends. */
      vec3 d = m == 1 || m == 3 || m == 8 || m == 10 ? c + vec3(.013, .014, .016) : m == 4 ? c + vec3(.013, .014, .016) * (1. - green) : c;
      /* Its twig is what it talks with, and it's black on black and the thinnest thing it has. From across a table it gets more light than the rest, or you couldn't tell up from hanging. From close up it's as black as it ever was. */
      bool twig = m == 3 || m == 4; float off = twig ? smoothstep(4.5, 9.5, length(vEye - vP)) : 0.; if (twig) d += .024 * off * (1. - green);
      if (m == 5) d = mix(d, vec3(.9), tint);
      /* One lamp, right overhead and turned down, and what little the room gives back. White at the top, nearly gone by the bottom: that's what makes it round. */
      float lamp = .92 * pow(clamp((dot(N, KEY) + .10) / 1.02, 0., 1.), 2.7) * mix(.16, 1., o.y) * (1. - .93 * hush), air = (.010 + .026 * up) * (.25 + .75 * o.x) + .022 * (1. - up) * lit;
      vec3 n = d * (lamp * vec3(.95, .98, 1.04) + air * (m == 11 ? 3. : 1.) * vec3(.70, .84, 1.18) + vG);
      n += F * hot * 1.5 * o.y * (1. - .92 * hush) * vec3(.95, .98, 1.04);
      /* A thin line of light down its edges, or you couldn't tell where it stops. */
      n += pow(1. - nv, twig ? mix(2.2, 1.4, off) : 3.6) * (.18 + .82 * up) * (twig ? mix(.36, .74, off) : mix(.30, .16, ink)) * (.4 + .6 * o.x) * (1. - .5 * hush) * vec3(.76, .88, 1.12);
      if (m == 4) n = mix(n, (1. - .45 * hush) * budColour * (.58 + .52 * full) + F * hot * 1.2, green);
      if (m == 5) n = mix(n, vec3(.93) * (.80 + .22 * full), tint);
      if (m == 9) n = col;
      col = mix(col, n, night);
    }
  }

#ifndef PAGE
  /* A ball of light. Its white parts let it through, the way a hand does over a torch, so you can see it going down. */
  vec4 lamp = T(${e.food});
  if (m == 5 && tint < -.5) { vec3 t = T(${e.food+1}).rgb; float heart = pow(nv, 2.2); col = mix(t * mix(.80, 1., heart), vec3(1.), pow(smoothstep(.34, 1., heart), 2.5)); }
  else if (lamp.w > .002) {
    vec3 t = T(${e.food+1}).rgb, l = lamp.xyz - vP; float d = dot(l, l), k = lamp.w * exp(-d * 7.5);
    /* Brightest right in front of it, where the shell's lit through. By the edges it's only what the inside throws back, and past them the shell's white again. */
    if (m == 0 || m == 6) { float q = exp(-d * 26.), a = lamp.w * (2.9 * q + .08 * exp(-d * 6.)); col = mix(col, mix(t, vec3(1.), .62 * smoothstep(.34, .60, q) * smoothstep(.25, .7, lamp.w)) * mix(.84 + .22 * full, 1., night), clamp(a, 0., .93)); }
    else if (m != 2) col += t * k * mix(.22, .42, step(2.5, float(m)) * step(float(m), 4.5));
    else col += t * k * .30;
  }
  /* A part of it that's lit from inside: a hand, a foot, its head. It's the same light as that, or the color it was born with if it's less than nothing. It comes up into its head from its neck, so there's less of it at the top. */
  if (abs(tint) > .002 && (m < 2 || m == 11)) { vec3 t = tint > 0. ? T(${e.food+1}).rgb : T(${e.face+8}).rgb; col = mix(col, mix(t * (.70 + .36 * full), vec3(1.), vI.z == 1 ? 0. : .42 * smoothstep(.45, 1., pow(nv, 2.2))), min(abs(tint), 1.) * (vI.z == 1 ? 1. - .6 * smoothstep(.25, .9, vL.y) : 1.)); }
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
`,O=`
${v}
uniform mat4 view, lens;
${b}
uniform vec3 eye;
uniform float far;
uniform float night;
uniform vec2 brink;
${p}
in vec3 position;
out vec3 vP, vO;
out vec2 vQ;
/* At night: where its glass is, which way it faces, what colour its eyes are, and where it stands. */
flat out vec3 vAt, vWay, vEyes;
flat out vec2 vHere;
flat out int vRow, vNear;
flat out float vUp, vShort;
${f}
${g}
void main() {
  row = gl_InstanceID;
  vRow = row; vec4 spot = T(${e.spot});
  /* It goes where the robot goes, and is only as big as the shadow. Below zero it is for a ball. */
  vec3 at = T(${e.ground}).xyz; float up = max(at.z, 0.);
  vec2 wide = at.z < 0. ? vec2(.5, .42) : vec2(1.8 - .2 * up, 1.4), mid = at.z < 0. ? vec2(.06, -.08) : at.xy + vec2(.6 - .18 * up, -.82 - .35 * up);
  /* A page has an edge, and a shadow that runs into one is cut off in a straight line. So by day it falls as short as it has to, and it's gone just before that. Nought and nought is a page that never said. */
  vShort = 0.; if (brink.x < brink.y) { float a = max(mid.x - wide.x, brink.x - spot.x), b = min(mid.x + wide.x, brink.y - spot.x); vShort = clamp((mid.x + wide.x - b) / 1.1, 0., 1.) * (1. - night); if (b > a) { mid.x = (a + b) * .5; wide.x = (b - a) * .5; } }
  /* A shadow falls to one side. A pool of light lies all round it. */
  vAt = vWay = vEyes = vec3(0.); vHere = at.xy;
  if (night > 0. && at.z >= 0.) { glass(vAt, vWay); vEyes = eyes(); vec2 to = vWay.xz * .45; wide = mix(wide, vec2(2.5, 2.1), night); mid = mix(mid, at.xy + to, night); }
#ifdef FAR
  int all = ONLY(${d(-1,["upperL","upperR","foreL","foreR","shinL","shinR"])});
#else
  int all = ONLY(${d(-1,["upperL","upperR"])});
#endif
  int near = 0; vec2 lo = vec2(1e3), hi = vec2(-1e3);
  for (int i = 0; i < ${e.count}; i++) {
    if ((all >> i & 1) == 0) continue;
    vec4 a = T(${e.blocks} + i * 2), b = T(${e.blocks} + 1 + i * 2);
    float low = i < 2 ? a.y - b.y : i > ${a.ball} && i < ${a.lamp} ? 0. : min(a.y, b.y) - a.w;
    if (a.w <= 0. || low > .35) continue;
    near |= 1 << i; vec2 r = i < 2 ? b.xz : vec2(a.w), e = i < 2 || i > ${a.ball} && i < ${a.thighL} ? a.xz : b.xz;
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
  /* On a page it lies behind everybody, so a shadow only ever falls on the page. When there's one kept behind another one it does as well, or it'd lie over that one's feet. */
  if (sheet.x > 0. || spot.z != 0.) gl_Position.z = gl_Position.w * .99999;
}
`,F=`
${v}
uniform vec4 sheet;
uniform float night, hush;
in vec3 vP, vO;
in vec2 vQ;
flat in int vRow, vNear;
flat in float vUp, vShort;
flat in vec3 vAt, vWay, vEyes;
flat in vec2 vHere;
out vec4 colour;
${f}
${p}
void main() {
  row = vRow;
  vec2 o = vO.xy * shut(vP, vec3(0., 1., 0.), vNear, true);
  /*
   * Fitted to the film's own floor, pixel by pixel. Close under things it is dark and tight, then one soft tail
   * falls away from the light. Everything else stays pure white, so there is no edge to find.
   */
  /* Where there isn't room for all of the tail it starts to thin out from its feet, so it's a short soft one and not a long one with its end cut off. */
  float S = 1. - (1. - .46 * (1. - vShort * smoothstep(0., .9, vQ.x)) * pow(1. - o.x, 3.4)) * (1. - .93 * (1. - o.y));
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
`;export{P as a,O as b,F as f,A as p};
