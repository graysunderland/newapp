import{l as b,B as D,R as Ue,S as Me,N as qe}from"./layout-_Qv25gQ_.js";import{j as We,b as H,E as Ae,k as Qe,H as oe,L as he,a as j,B as be,W as Se,A as Ve,i as je,N as ge,T as ae}from"./spring-COzDYhIj.js";const Xe=We.map(e=>e==="body"||["neck","pelvis"].includes(e)?0:/^(thigh|shin)/.test(e)?e.endsWith("L")?9:10:e.startsWith("foot")?e.endsWith("L")?11:12:["head","face","antenna","branchA","branchB","budA","budB"].includes(e)?1:Qe.includes(e)?e.endsWith("L")?2:3:e==="ball"||e.startsWith("egg")||e.startsWith("chip")?4:e==="cup"||e==="stand"?5:e==="cup2"?6:e==="wall"?7:8),Y=e=>Number.isInteger(e)?e+".":String(e),Je={body:0,head:1,upperL:2,foreL:2,handL:2,upperR:3,foreR:3,handR:3,ball:4,cup:5,cup2:6,wall:7,lamp:8,thighL:9,shinL:9,footL:11,thighR:10,shinR:10,footR:12},de=["shinL","shinR","footL","footR"],fe=["upperL","upperR","foreL","foreR"],Ze={0:de,1:[...de,"thighL","thighR"],2:[...de,"upperR"],3:[...de,"upperL"],9:[...fe,"footR"],10:[...fe,"footL"],11:fe,12:fe},ze=(e,n=Ze[e]??[])=>Object.keys(D).reduce((t,s)=>Je[s]===e||n.includes(s)?t:t|1<<D[s],0),et=~["cup","cup2","wall","lamp"].reduce((e,n)=>e|1<<D[n],0),Ce=`
#ifdef PAGE
#define ONLY(x) ((x) & ${et})
#else
#define ONLY(x) (x)
#endif
`,ue=`
precision highp float;
precision highp int;
uniform highp sampler2D pose;
int row;
#define T(x) texelFetch(pose, ivec2(x, row), 0)
const vec3 KEY = vec3(-.302, .889, .343);
`,me=`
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
  for (int i = 0; i < ${b.count}; i++) {
    if ((see >> i & 1) == 0) continue;
    vec4 a = T(${b.blocks} + i * 2);
    if (a.w <= 0.) continue;
    vec4 b = T(${b.blocks} + 1 + i * 2);
    float s, k;
    if (i < 2) {
      /* Body and head are stretched balls: measure in a space where they are round. */
      vec3 q = a.w / b.xyz, v = (a.xyz - p) * q;
      s = hides(v, normalize(n / q), a.w);
      k = covers(vec3(0.), normalize(KEY * q), .435, v, vec3(0.), a.w);
    }
#ifndef PAGE
    else if (i == ${D.wall}) {
      if (!ground && p.y > a.y) continue;
      vec2 d = abs(p.xz - a.xz) - b.xz; float e = length(max(d, 0.)), t = max(a.y - p.y, 0.), run = b.z / (b.z + e * .7);
      s = .5 * (1. - e / sqrt(e * e + t * t + 1e-5)) * run * (ground ? 1. : max(0., -sign(p.x - a.x) * n.x));
      k = ground ? .55 * run * pow(clamp(1. - e / (t * .62 + .02), 0., 1.), 2.) : 0.;
    } else if (i == ${D.cup} || i == ${D.cup2}) {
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
  vec4 at = T(${b.blocks}), size = T(${b.blocks+1});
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
`,ke=`
vec3 eyes() {
  vec4 l = T(${b.face+1}), r = T(${b.face+3});
  return T(${b.face}).rgb * T(${b.gaze}).w * (.45 + .55 * clamp((l.x * l.y + r.x * r.y) * ${Y(+(.5/(Ae.w*Ae.h)).toFixed(3))}, 0., 1.));
}
/* The middle of its glass, and which way that faces. */
void glass(out vec3 at, out vec3 way) {
  vec4 a = T(${H("head")*4}), b = T(${H("head")*4+1}), c = T(${H("head")*4+2});
  vec4 q = vec4(0., ${Y(oe.y-.08)}, ${Y(oe.z+oe.d/2)}, 1.);
  at = vec3(dot(a, q), dot(b, q), dot(c, q)); way = vec3(a.z, b.z, c.z);
}
/* How much of that light lands at p, which faces n. */
float lands(vec3 p, vec3 n, vec3 at, vec3 way) { vec3 l = at - p; float d = dot(l, l); l /= sqrt(d + 1e-5); return max(dot(n, l) * .8 + .2, 0.) * max(-dot(l, way) + .42, 0.) * .7 / (.30 + d); }
vec3 bud(int b) { return vec3(T(b * 4).w, T(b * 4 + 1).w, T(b * 4 + 2).w); }
`,Ye=`
uniform vec4 sheet;
vec4 place(vec4 at) {
  if (sheet.x <= 0.) return at;
  vec4 g = T(${b.page});
  return vec4((at.xy - sheet.yz * at.w) * g.z + g.xy * at.w, at.z * sheet.x + at.w * ((2. * g.w + 1.) * sheet.x - 1.), at.w);
}
`,vt=`
${ue}
uniform mat4 view, lens;
uniform vec3 eye;
uniform float night;
uniform vec3 budColour;
${Ye}
${ke}
in vec3 position, normal;
in vec4 tag;
/* What it lights itself with at night: its eyes on its paws, its buds on the top of its head. */
out vec3 vG;
out vec3 vP, vN, vL, vE;
flat out ivec4 vI;
flat out vec2 vX;
flat out vec3 vEye;
const int FAMILY[${We.length}] = int[](${Xe.join(",")}), SEES[13] = int[](${Array.from({length:13},(e,n)=>ze(n)).join(",")});
${Ce}
/* Shadows this soft are worked out at the corners of its triangles, and nobody can tell. At every pixel they would be most of what a robot costs. */
out vec3 vO;
${me}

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
    int o = way == 3 ? ${b.branchA} : ${b.branchB};
    vec4 a = T(o), c = T(o + 1), d = T(o + 2); vec3 s = vec3(a.w, c.w, 0.);
    float t = p.y, u = 1. - t;
    vec3 at = u * u * u * s + 3. * u * u * t * a.xyz + 3. * u * t * t * c.xyz + t * t * t * d.xyz;
    vec3 go = normalize(u * u * (a.xyz - s) + 2. * u * t * (c.xyz - a.xyz) + t * t * (d.xyz - c.xyz));
    vec3 x = normalize(cross(go, vec3(0., 0., 1.))), z = cross(x, go);
    n = x * normal.x + z * normal.z;
    p = at + (x * position.x + z * position.z) * (d.w > 0. ? d.w : 1.);
  }
  vec4 q = vec4(p, 1.), spot = T(${b.spot}); float rise = T(${b.look}).z;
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
    vec3 at, way; glass(at, way); vec4 look = T(${b.look});
    if (vI.z != 1) vG = eyes() * lands(vP, N, at, way) * .62;
    for (int i = 0; i < 2; i++) { vec3 l = bud(i == 0 ? ${H("budA")} : ${H("budB")}) - vP; float d = dot(l, l); vG += budColour * (i == 0 ? look.x : look.w) * max(dot(N, l) / sqrt(d + 1e-5), 0.) * .030 / (.03 + d); }
  }
  gl_Position = place(lens * view * vec4(vP.x + spot.x, vP.y * rise, vP.z + spot.y, 1.));
}
`,dt=`
${ue}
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
${me}

/* A robot has it from its corners. The things round it have long flat sides with no corners where it matters, so theirs is worked out here. */
vec2 open(vec3 p, vec3 n, int own, bool ground) {
  if (own < 4 || own > 8) return vO.xy;
  int see = 0; for (int i = 0; i < ${b.count}; i++) if (int(T(${b.blocks} + 1 + i * 2).w) != own) see |= 1 << i;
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
${Ue}
void main() {
  row = vI.x; int m = vI.y;
  vec3 V = normalize(vEye - vP), N = normalize(vN);
  vec4 look = T(${b.look});
  float nv = clamp(dot(N, V), 0., 1.), tint = vX.x, green = vI.w == ${H("budB")} ? look.w : look.x;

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
  else if (m == 11) { c = T(${b.face+7}).w > .5 ? T(${b.face+8}).rgb : vec3(.0070, .0077, .0090); rough = .5; shine = .035; }
  /* Its footprint, raised on both soles. The other foot has it the other way round. */
  vec3 ax = dFdx(vP), ay = dFdy(vP), lx = dFdx(vL), ly = dFdy(vL);
  if (m == 11 && (vI.w == ${H("footL")} || vI.w == ${H("footR")}) && T(${b.born}).x > 0.) {
    vec2 mm = vec2(vI.w == ${H("footL")} ? ${Y(Me.x/(he.foot.wide*.95/2))} : ${Y(-22.5/(he.foot.wide*.95/2))}, ${Y(Me.y/(he.foot.long*.965/2))}), at = vec2(vL.x, vL.z - ${Y(he.foot.ahead)}) * mm, sx = lx.xz * mm, sy = ly.xz * mm;
    vec4 up = T(${b.born}); for (int i = 0; i < ${qe/4}; i++) sole[i] = T(${b.born+1} + i);
    /* How many mm a pixel is here. A ridge under two and a half pixels would only shimmer, so by then it has gone. */
    float w = max(length(sx), length(sy)), see = smoothstep(2.5, 3.8, 2. * sole[0].y / w), soft = 11.;
    /* It comes up from the middle outwards. Each ridge starts as a thread and fills out. */
    float a = smoothstep(0., 1., (up.x * (sole[1].z + soft) - length(at - sole[1].xy)) / soft), thin = (1. - a) * (sole[0].y + .8);
    vec3 before = up.y > .5 ? c : vec3(.0070, .0077, .0090), own = dot(c, vec3(1.)) < .06 ? vec3(.05, .052, .056) : c;
    if (see > 0. && a > 0.) {
      float e = max(.3, w * .6), h = soleRidge(at) - thin, hx = soleRidge(at + vec2(e, 0.)) - thin, hy = soleRidge(at + vec2(0., e)) - thin, r = 1.3 + w * .5;
      vec3 z = vec3(h, hx, hy); z = smoothstep(vec3(-.5 - w * .5), vec3(r), z);
      vec2 g = (z.yz - z.x) / e * see * ${Y(1.5/150)};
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
    vec2 g = vL.xy - vec2(0., ${Y(oe.y)});
    vec3 L = normalize(vE);
    g -= L.xy / max(L.z, .3) * .008;
    vec4 e1 = T(${b.gaze});
    /* One pixel wide, measured on the glass. Measured on the eye itself it goes wrong in the middle of the arch. */
    vec2 gx = dFdx(g), gy = dFdy(g); float w = max(.8 * sqrt(dot(gx, gx) + dot(gy, gy)), 1e-5);
    vec4 c0 = T(${b.face}), l0 = T(${b.face+1}), l1 = T(${b.face+2}), r0 = T(${b.face+3}), r1 = T(${b.face+4}), mo = T(${b.face+5}), m1 = T(${b.face+6}), ch = T(${b.face+7});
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
      if (i == ${D.upperR}) continue;
      vec4 a = T(${b.blocks} + i * 2); if (a.w <= 0.) continue;
      vec4 b = T(${b.blocks+1} + i * 2);
      seen = max(seen, covers(vP, R, .10, a.xyz, b.xyz - a.xyz, a.w) * (i == 8 ? .1 : 1.));
    }
#endif
    float room = (.012 + .27 * box(R, .55) + .022 * smoothstep(-.05, -.8, R.y) + .10 * pow(1. - nv, 2.)) * (1. - .55 * night);
    col = vec3(.0011, .0012, .0015) + F * mix(room, .17, seen) * mix(.5, 1., o.x) * vec3(.98, 1., 1.03);
    col += c0.rgb * glow * mix(.10, .15, night) + vec3(.95, .16, .22) * cheek;
    /* Its brain, or anything else that is a picture, lit under the same glass. */
    vec4 pic = T(${b.mind});
    if (pic.w > .002) { vec4 b = texture(album, pic.xy + clamp(g / vec2(${Y(j.w)}, ${Y(j.h)}) + .5, 0., 1.) * pic.z); vec3 l = b.rgb / max(b.a, 1e-4); l = mix(l / 12.92, pow((l + .055) / 1.055, vec3(2.4)), step(.04045, l)); col = mix(col, l, b.a * pic.w); }
    col = mix(col, c0.rgb, max(on, lips)); col = mix(col, vec3(.92, .13, .20), tng);
    vec4 wet = T(${b.face+9});
    if (wet.x > .02) { float t = min(tear(pr, wet.xyz, 0.), tear(pl, wet.xyz, 1.)); col += vec3(.04, .35, .7) * .16 * exp(-max(t, 0.) * 30.) * wet.x; col = mix(col, mix(vec3(.10, .50, .95), vec3(.62, .9, 1.), smoothstep(-.004, -.022, t)), clamp(.5 - t / w, 0., 1.)); }
#ifndef PAGE
    /* Dust, and the prints your fingers left. It lies on the glass, so what's lit under it is dimmer and softer. */
    float dust = T(${b.food+1}).w;
    if (dust > .002) { float q = dust * texture(dirt, clamp(g / vec2(${Y(j.w)}, ${Y(j.h)}) + .5, 0., 1.)).r; col = mix(col, vec3(.215, .208, .196) * (.35 + .75 * full * o.x) * mix(1., .16, night) + c0.rgb * glow * .16, q * .86); }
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
      float h = abs(vL.y - ${Y(be.seam)}), w = fwidth(vL.y);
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
  vec4 lamp = T(${b.food});
  if (m == 5 && tint < -.5) { vec3 t = T(${b.food+1}).rgb; float heart = pow(nv, 2.2); col = mix(t * mix(.80, 1., heart), vec3(1.), .66 * smoothstep(.34, 1., heart)); }
  else if (lamp.w > .002) {
    vec3 t = T(${b.food+1}).rgb, l = lamp.xyz - vP; float d = dot(l, l), k = lamp.w * exp(-d * 7.5);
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
`,ft=`
${ue}
uniform mat4 view, lens;
${Ye}
uniform vec3 eye;
uniform float far;
uniform float night;
${ke}
in vec3 position;
out vec3 vP, vO;
out vec2 vQ;
/* At night: where its glass is, which way it faces, what colour its eyes are, and where it stands. */
flat out vec3 vAt, vWay, vEyes;
flat out vec2 vHere;
flat out int vRow, vNear;
flat out float vUp;
${me}
${Ce}
void main() {
  row = gl_InstanceID;
  vRow = row; vec4 spot = T(${b.spot});
  /* It goes where the robot goes, and is only as big as the shadow. Below zero it is for a ball. */
  vec3 at = T(${b.ground}).xyz; float up = max(at.z, 0.);
  vec2 wide = at.z < 0. ? vec2(.5, .42) : vec2(1.8 - .2 * up, 1.4), mid = at.z < 0. ? vec2(.06, -.08) : at.xy + vec2(.6 - .18 * up, -.82 - .35 * up);
  /* A shadow falls to one side. A pool of light lies all round it. */
  vAt = vWay = vEyes = vec3(0.); vHere = at.xy;
  if (night > 0. && at.z >= 0.) { glass(vAt, vWay); vEyes = eyes(); vec2 to = vWay.xz * .45; wide = mix(wide, vec2(2.5, 2.1), night); mid = mix(mid, at.xy + to, night); }
#ifdef FAR
  int all = ONLY(${ze(-1,["upperL","upperR","foreL","foreR","shinL","shinR"])});
#else
  int all = ONLY(${ze(-1,["upperL","upperR"])});
#endif
  int near = 0; vec2 lo = vec2(1e3), hi = vec2(-1e3);
  for (int i = 0; i < ${b.count}; i++) {
    if ((all >> i & 1) == 0) continue;
    vec4 a = T(${b.blocks} + i * 2), b = T(${b.blocks} + 1 + i * 2);
    float low = i < 2 ? a.y - b.y : i > ${D.ball} && i < ${D.lamp} ? 0. : min(a.y, b.y) - a.w;
    if (a.w <= 0. || low > .35) continue;
    near |= 1 << i; vec2 r = i < 2 ? b.xz : vec2(a.w), e = i < 2 || i > ${D.ball} && i < ${D.thighL} ? a.xz : b.xz;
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
`,ut=`
${ue}
uniform vec4 sheet;
uniform float night, hush;
in vec3 vP, vO;
in vec2 vQ;
flat in int vRow, vNear;
flat in float vUp;
flat in vec3 vAt, vWay, vEyes;
flat in vec2 vHere;
out vec4 colour;
${me}
${ke}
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
`,M={shell:0,rubber:1,glass:2,twig:3,bud:4,ball:5,cup:6,egg:7,lamp:8,lightA:9,wall:10,accent:11},J={curl:1,stretch:2,branchA:3,branchB:4},R=Math.PI*2,{abs:q,cos:T,sin:k,pow:E,sign:tt,hypot:K,max:I,min:U}=Math,ie=e=>{const n=new Map;return t=>{let s=n.get(t);return s===void 0&&n.set(t,s=e(t)),s}};class ot{n=0;m=0;pos=new Float32Array(3*4096);nor=new Int8Array(3*4096);tag=new Uint8Array(4*4096);idx=new Uint32Array(3*8192);vertex(n,t,s,p,f,u,g=1){const x=this.n++,m=127*g/(K(t[0],t[1],t[2])||1);if(x*3+3>this.pos.length){const a=c=>{const l=new c.constructor(c.length*2);return l.set(c),l};this.pos=a(this.pos),this.nor=a(this.nor),this.tag=a(this.tag)}const{pos:o,nor:h,tag:r}=this,v=x*3,i=x*4;return o[v]=n[0],o[v+1]=n[1],o[v+2]=n[2],h[v]=Math.round(t[0]*m),h[v+1]=Math.round(t[1]*m),h[v+2]=Math.round(t[2]*m),r[i]=s,r[i+1]=p,r[i+2]=f,r[i+3]=u,x}sheet(n,t,s,p,f,u={}){const g=H(n),x=this.n,m=.001,o=f,h=u.n??((v,i)=>{const a=p[0],c=p[p.length-1],l=i<=a?a+m*(c-a):i>=c?c-m*(c-a):i,d=o(v+m,l),y=o(v-m,l),w=o(v,U(c,l+m*(c-a))),z=o(v,I(a,l-m*(c-a))),N=[d[0]-y[0],d[1]-y[1],d[2]-y[2]],L=[w[0]-z[0],w[1]-z[1],w[2]-z[2]];return[L[1]*N[2]-L[2]*N[1],L[2]*N[0]-L[0]*N[2],L[0]*N[1]-L[1]*N[0]]}),r=u.flip?-1:1;for(const v of p)for(let i=0;i<s;i++){const a=i/s,c=u.both?.(a,v),l=c?c[0]:o(a,v);this.vertex(l,c?c[1]:h(a,v),g,t,u.way??0,u.w?Math.round(u.w(v,l)*255):0,r)}for(let v=0;v<p.length-1;v++)for(let i=0;i<s;i++){const a=x+v*s+i,c=x+v*s+(i+1)%s;this.tri(a,c,c+s),this.tri(a,c+s,a+s)}}tri(n,t,s){const p=this.pos,f=this.nor,u=n*3,g=t*3,x=s*3,m=p[u],o=p[u+1],h=p[u+2],r=p[g]-m,v=p[g+1]-o,i=p[g+2]-h,a=p[x]-m,c=p[x+1]-o,l=p[x+2]-h,d=v*l-i*c,y=i*a-r*l,w=r*c-v*a;if(d*d+y*y+w*w<1e-18)return;const z=this.m++*3;if(z+3>this.idx.length){const B=new Uint32Array(this.idx.length*2);B.set(this.idx),this.idx=B}const N=d*(f[u]+f[g]+f[x])+y*(f[u+1]+f[g+1]+f[x+1])+w*(f[u+2]+f[g+2]+f[x+2]),L=this.idx;L[z]=n,L[z+1]=N>=0?t:s,L[z+2]=N>=0?s:t}}const W=(e,n=0,t=1)=>Array.from({length:e+1},(s,p)=>n+(t-n)*p/e),F=e=>I(6,Math.round(e/2)*2),Le=(e,n,t)=>ie(s=>{const p=q(T(s)),f=q(k(s));let u=0,g=1,x=0,m=0;for(let o=0;o<40;o++){const h=(u+g)/2,r=1-h;x=e*(r*r*r+3*r*r*h+3*r*h*h*t),m=n*(3*r*r*h*t+3*r*h*h+h*h*h),m*p<x*f?u=h:g=h}return K(x,m)}),pe=(e,n,t)=>ie(s=>E(E(q(T(s))/e,t)+E(q(k(s))/n,t),-1/t)),se=(e,n)=>tt(e)*E(q(e),n);function at(e,n){const t=[];return e.forEach((s,p)=>{const f=s[2]??0,u=e[p-1],g=e[p+1];if(!f||!u||!g){t.push([s[0],s[1]]);return}let x=u[0]-s[0],m=u[1]-s[1],o=g[0]-s[0],h=g[1]-s[1];const r=K(x,m),v=K(o,h);x/=r,m/=r,o/=v,h/=v;const i=Math.acos(I(-1,U(1,x*o+m*h)))/2,a=U(f/Math.tan(i),r*.499,v*.499),c=a*Math.tan(i),l=x+o,d=m+h,y=K(l,d)||1,w=s[0]+l/y*(c/k(i)),z=s[1]+d/y*(c/k(i)),N=Math.atan2(s[1]+m*a-z,s[0]+x*a-w);let L=Math.atan2(s[1]+h*a-z,s[0]+o*a-w)-N;L>Math.PI&&(L-=R),L<-Math.PI&&(L+=R);for(let B=0;B<=n;B++){const Z=N+L*B/n;t.push([w+T(Z)*c,z+k(Z)*c])}}),t}function X(e,n,t,s,p,f={}){const u=at(p,f.arc??4),g=u.length,x=u.map((h,r)=>{const v=u[I(0,r-1)],i=u[r],a=u[U(g-1,r+1)];let c=0,l=0;for(const[d,y]of[[v,i],[i,a]]){const w=K(y[0]-d[0],y[1]-d[1]);w>1e-9&&(c+=(y[0]-d[0])/w/w,l+=(y[1]-d[1])/w/w)}return[l,-c]}),m=f.squash??1,o=W(g-1,0,g-1);e.sheet(n,t,s,o,(h,r)=>{const[v,i]=u[r];return[T(h*R)*v,i,k(h*R)*v*m]},{n:(h,r)=>{const[v,i]=x[r];return[T(h*R)*v,i,k(h*R)*v/m]},way:f.way,w:f.w?h=>f.w(u[h][1]):void 0,flip:f.flip})}function $e(e,n,t,s,p,f=[0,0,0],u=[1,1,1],g){const x=Math.round(p/2),m=(o,h)=>{const r=h*Math.PI;return[f[0]+k(r)*T(o*R)*s*u[0],f[1]-T(r)*s*u[1],f[2]+k(r)*k(o*R)*s*u[2]]};e.sheet(n,t,p,W(x),m,{n:(o,h)=>{const r=h*Math.PI;return[k(r)*T(o*R)/u[0],-T(r)/u[1],k(r)*k(o*R)/u[2]]},way:g})}function nt(e,n){const{w:t,h:s,d:p,p:f,front:u,back:g}=oe,x=t/2,m=s/2,o=p/2,h=oe.y,r=oe.z,v=F(76*n),i=j.gap,a=.009,c=j.w/2,l=j.h/2,d=(P,A,$,O)=>$*E(I(0,1-E(q(P)/x,f)-E(q(A)/m,f)),1/O),y=(P,A,$,O,S)=>[f/x*se(P/x,f-1),f/m*se(A/m,f-1),S/O*se($/O,S-1)],w=P=>(P[1]+=h,P[2]+=r,P),z=Le(c+i,l+i,j.k),N=P=>z(P)+a,L=pe(x,m,f),B=ie(P=>Math.asin(E(N(P)/L(P),f/2))),Z=(P,A,$,O,S)=>{const C=P*R,_=S>0?B(C):0,ee=S>0?_+(Math.PI/2-_)*A:Math.PI/2*(1-A),G=L(C)*E(I(0,k(ee)),2/f);return[T(C)*G,k(C)*G,S*$*E(I(0,T(ee)),2/O)]};e.sheet("head",M.shell,v,W(I(5,Math.round(12*n))),null,{both:(P,A)=>{const $=Z(P,A,o,u,1),O=y($[0],$[1],A>.999?0:$[2],o,u);return[w($),O]}}),e.sheet("head",M.shell,v,W(I(6,Math.round(14*n))),null,{both:(P,A)=>{const $=Z(P,A,o,g,-1),O=A>.999?[0,0,-1]:y($[0],$[1],A<.001?0:$[2],o,g);return[w($),O]}});const re=(P,A=0)=>ie($=>{const S=P($),C=T($)*S,_=k($)*S,ee=d(C,_,o,u)-A,G=y(C,_,ee,o,u),Q=K(G[0],G[1],G[2])||1,ce=P($+.001),ve=P($-.001),te=T($+.001)*ce-T($-.001)*ve,V=k($+.001)*ce-k($-.001)*ve,le=K(te,V);return[C,_,ee,G[0]/Q,G[1]/Q,G[2]/Q,V/le,-te/le]}),Te=([P,A,$,O,S,C,_,ee],G,Q,ce,ve=0)=>{const te=k(ce),V=T(ce),le=_*G,Ie=ee*G;return[[P+le*Q*te-O*Q*(1-V),A+Ie*Q*te-S*Q*(1-V),$-C*Q*(1-V)-ve],[O*V+le*te,S*V+Ie*te,C*V]]},Ge=re(N),xe=(P,A)=>Te(Ge(P*R),-1,a,A*Math.PI/2);e.sheet("head",M.shell,v,W(I(2,Math.round(4*n))),null,{both:(P,A)=>{const[$,O]=xe(P,A);return[w($),O]}}),e.sheet("head",M.rubber,v,[0,1],null,{both:(P,A)=>{const[$,O]=xe(P,1);return $[2]-=.045*A,[w($),O]}}),e.sheet("head",M.rubber,v,[0,1],null,{both:(P,A)=>{const[$,O]=xe(P,1);return[w([$[0]+O[0]*.03*A,$[1]+O[1]*.03*A,$[2]-.045]),[0,0,1]]}});const ye=.009,Pe=Le(c,l,j.k),_e=re(P=>Pe(P)-ye,.0015),De=(P,A)=>{const $=P*R;if(A>1)return Te(_e($),1,ye,(U(A,2)-1)*Math.PI/2,A>2?(A-2)*.03:0);const O=(Pe($)-ye)*A,S=T($)*O,C=k($)*O,_=d(S,C,o,u)-.0015;return[[S,C,_],y(S,C,_,o,u)]},He=I(4,Math.round(10*n)),Ke=I(2,Math.round(4*n));e.sheet("face",M.glass,v,[...W(He),...W(Ke,1,2).slice(1),3],null,{both:(P,A)=>{const[$,O]=De(P,A);return[w($),O]}})}function st(e,n){const{base:t,waist:s,top:p,lo:f,hi:u,tilt:g,seam:x}=be,m=be.w/2,o=F(76*n),h=Math.asin(E((s-x)/(s-t),f/2)),r=Math.PI/2,v=ie(i=>{const a=i<0?f:u,c=k(q(i));return[m*E(I(0,T(i)),2/a),i<0?s-(s-t)*E(c,2/a):s+(p-s)*E(c,2/a)]});e.sheet("body",M.shell,o,W(F(32*n)),(i,a)=>{const[c,l]=v(-h+(h+r)*a);return[T(i*R)*c,l,k(i*R)*c]}),e.sheet("pelvis",M.shell,o,W(F(20*n)),(i,a)=>{const[c,l]=v(-r+(r-h)*a),d=k(i*R)*c;return[T(i*R)*c,l+g*d*E(I(0,(x-l)/(x-t)),1.35),d]}),X(e,"neck",M.rubber,F(36*n),[[.06,-.09],[ge.r-.004,-.085,.02],[ge.r,0,.05],[ge.r-.006,.07,.02],[.05,.075]],{arc:n>.6?4:2})}function Re(e,n,t,s,p,f){const u=F(18*f),g=I(8,Math.round(24*f));e.sheet(n,M.twig,u,W(g),(x,m)=>{const o=(t+(s-t)*m)*(m>.995?.02:1)+.006*E(I(0,1-m/.12),2);return[T(x*R)*o,m,k(x*R)*o]},{n:x=>[T(x*R),0,k(x*R)],way:p})}function ne(e,n,t,s,p,f=44){const{w:u,d:g,y0:x,y1:m,belly:o=.5,lo:h=2.6,hi:r=2.6,p:v=2.25,z:i=0,from:a=0,to:c=1}=s,l=x+(m-x)*o,d=pe(u/2,g/2,v);e.sheet(n,t,F(f*p),W(F(f*.46*p*(c-a)),a,c),(y,w)=>{const z=(w-.5)*Math.PI,N=k(z),L=y*R,B=d(L)*E(I(0,T(z)),2/(z<0?h:r));return[T(L)*B,z<0?l-(l-x)*E(-N,2/h):l+(m-l)*E(N,2/r),i+k(L)*B]})}function Ne(e,n,t,s,p,f){const u=t.length-1,[g,x,m]=t[0],[o,h,r]=t[u],v=U(x,m)*f,i=U(h,r)*f,a=g-v,c=o+i,l=(y,w)=>{let z=0;for(;z<u-1&&y>t[z+1][0];)z++;const[N,L]=[t[z],t[z+1]],B=I(0,U(1,(y-N[0])/(L[0]-N[0])));return N[w]+(L[w]-N[w])*B*B*(3-2*B)},d=y=>E(I(0,1-E(I(0,y),2.2)),1/2.2);e.sheet(n,M.shell,F(32*s),W(F(22*s)),(y,w)=>{const z=a+(c-a)*(.5-.5*T(w*Math.PI)),N=y*R,L=z<g?d((g-z)/v):z>o?d((z-o)/i):1,B=l(z,1)/2*L,Z=l(z,2)/2*L;if(B<1e-6)return[0,z,0];const re=E(E(q(T(N))/B,p)+E(q(k(N))/Z,p),-1/p);return[T(N)*re,z,k(N)*re]})}function Ee(e,n,t){const s=`upper${n}`,p=`fore${n}`,{x:f,y:u,z:g,upper:x,fore:m,r:o}=Ve,h=n==="L"?1:-1;e.sheet("body",M.rubber,F(30*t),W(F(8*t),.2,.66),(r,v)=>{const i=h*r*R,a=v*Math.PI,c=o*1.13;return[h*(f-o*.5+T(a)*o*.34),u-o*.02+k(a)*T(i)*c,g+k(a)*k(i)*c]}),Ne(e,s,[[o*.02,o*1.84,o*1.76],[x*.55,o*1.94,o*1.8],[x-o*.62,o*1.9,o*1.76]],t,2.2,.46),ne(e,p,M.rubber,{w:o*1.74,d:o*1.6,y0:-o*.86,y1:o*.86,lo:2.1,hi:2.1,p:2.1},t,28),Ne(e,p,[[o*.62,o*1.9,o*1.76],[m*.55,o*2.06,o*1.9],[m-o*.34,o*2.2,o*2]],t,2.35,.3),ne(e,p,M.rubber,{w:o*1.8,d:o*1.62,y0:m-o*.5,y1:m+o*.42,lo:3,hi:3,p:2.3,from:.5},t,26),it(e,n,t)}function Oe(e,n,t,s,p,f,u,g){const m=.003+.003/t,o=.24;e.sheet(n,M.accent,F(I(9,20*t)),t>.6?[0,.4,.76,.88,.96,1,1.05]:[0,.5,.82,1,1.05],(h,r)=>{const v=h*R,i=T(v)*p*r,a=s+k(v)*f*r;return[i,a,u(i,a)+(r>1?-m:.0045*Math.sqrt(I(0,1-I(0,(r-1+o)/o)**2)))]},{way:g})}function it(e,n,t){const{palm:s,thick:p,middle:f,digit:u,r:g}=je,x=`palm${n}`,m=2.25,o=pe(s,s*.94,2.2),h=t>.6?8:5,r=ie(v=>{const i=v*Math.PI;return[E(I(0,k(i)),2/m),-p*se(T(i),2/m)]});e.sheet(x,M.rubber,F(26*t),W(F(14*t)),(v,i)=>{const a=v*R,c=o(a)*r(i)[0];return[T(a)*c,f+k(a)*c,-r(i)[1]]}),Oe(e,x,t,f,s*.62,s*.59,(v,i)=>p*E(I(0,1-E(K(v,i-f)/o(Math.atan2(i-f,v)),m)),1/m));for(const[v,i,a]of[[`finger1${n}`,u,g],[`finger2${n}`,u,g],[`thumb${n}`,u*.94,g*1.02]]){const c=W(h).map(d=>[a*k(d*Math.PI/2),-.03+a*.8*(1-T(d*Math.PI/2))]),l=W(h).map(d=>[a*T(d*Math.PI/2),i-a+a*k(d*Math.PI/2)]);X(e,v,M.rubber,F(22*t),[...c,[a*1.02,i*.45],...l],{arc:2,way:J.curl}),Oe(e,v,t,i-a*1.06,a*.6,a*.7,(d,y)=>Math.sqrt(I(0,a*a-d*d-I(0,y-i+a)**2)),J.curl)}}function Fe(e,n,t){const s=`thigh${n}`,p=`shin${n}`,f=`foot${n}`,{thigh:u,shin:g,wide:x,deep:m,stick:o,foot:h}=he,r=u+.115;ne(e,s,M.shell,{w:x,d:m,y0:-.105,y1:r,belly:1-.38,lo:2.15,hi:2.7,p:2.3},t),ne(e,s,M.rubber,{w:o*2.5,d:o*2.5,y0:r-.107,y1:r+.013,from:.5},t,32),X(e,p,M.shell,F(30*t),[[0,.05],[o,.05,o*.98],[o,g,o*.98],[0,g]],{arc:t>.6?6:3}),ne(e,f,M.accent,{w:h.wide*.95,d:h.long*.965,y0:-.108,y1:-.108+h.high*.6,belly:.4,lo:3.4,hi:3,z:h.ahead,p:2.35,to:.56},t),ne(e,f,M.shell,{w:h.wide,d:h.long,y0:-.108+h.sole,y1:-.108+h.high,belly:.3,lo:3.2,hi:2.1,z:h.ahead,p:2.3,from:.3},t)}function Be(e,n,t,s,p,f,u=M.cup,g=.78){const x=F(44*f),m=t-p,o=t*g,h=f>.6?4:2,r=v=>v>s*.55?1:0;X(e,n,u,x,[[0,.006],[o*.86,.006],[o*.9,0],[o,0,.028],[t,s-1e-4,p*.5],[m,s,p*.5],[o-p,p*1.5,.05],[0,p*1.5]],{arc:h,way:J.stretch,w:r})}function rt(e,n){const t=Se;$e(e,"ball",M.ball,t.ball,F(34*n)),Be(e,"cup",t.cup.r,t.cup.h,t.cup.wall,n),Be(e,"cup2",t.cup.r,t.cup.h,t.cup.wall,n);const s=t.wall.w/2,p=t.wall.d/2,f=F(40*I(n,.7)),u=Math.round(8*I(n,.6)),g=5,x=pe(s,p,g),m=(l,d)=>{const y=x(l),w=T(l)*y,z=k(l)*y,N=se(w/s,g-1)/s,L=se(z/p,g-1)/p,B=K(N,L);return[w-N/B*d,z-L/B*d,N/B,L/B]},o=l=>{const d=I(0,l)*(Math.PI/2),y=s*.94;return[y*(1-T(d)),1-y+y*k(d),d]},h=[-1,-.98,0,...W(u).slice(1)];e.sheet("wall",M.wall,f,h,(l,d)=>{const[y,w]=d<0?[d<-.99?.006:0,d<-.99?0:.008]:o(d),z=m(l*R,y);return[z[0],w,z[1]]},{n:(l,d)=>{const y=o(d)[2],w=m(l*R,0);return d<0?[w[2],0,w[3]]:[w[2]*T(y),k(y),w[3]*T(y)]},way:J.stretch,w:l=>l>=0?1:0}),e.sheet("wall",M.wall,f,[0,1],(l,d)=>{const[y,w]=o(1),z=m(l*R,y);return[z[0]*(1-d),w,z[1]*(1-d)]},{n:()=>[0,1,0],way:J.stretch,w:()=>1});const r=t.lamp,v=F(44*n),i=n>.6?4:2;X(e,"lamp",M.lamp,v,[[r.r-.013,0,.004],[r.r,0,.006],[r.r*.62,r.h,.032],[.03,r.h+.004,.004],[.028,r.h+.012]],{arc:i}),X(e,"lamp",M.lightA,v,[[0,.014],[r.r-.016,.014],[r.r-.013,0]],{flip:!0}),X(e,"lamp",M.rubber,F(14*n),[[.03,r.h],[.027,r.h+.034,.01],[.0085,r.h+.044,.008],[.0075,r.h+.07],[2e-4,r.h+.27]],{arc:3});const a=t.stand.r,c=.16;X(e,"stand",M.cup,F(38*n),[[0,0],[a,0,.012],[a*.985,.03,.03],[a*.9,.062,.05],[a*.9,.098,.05],[a*.985,c-.026,.03],[a,c,.007],[a*.85,c,.007],[a*.62,c-.045,.04],[0,c-.062]],{arc:n>.6?4:2,way:J.stretch,w:l=>I(0,U(1,(l-.05)/.06))}),ct(e,n)}const we=e=>{const n=e*2-1;return Math.sqrt(I(0,1-n*n))*(1-.13*n-.045*n*n)};function ct(e,n){const{r:t,half:s}=Se.egg,p=s*2,f=F(30*n),u=I(6,Math.round(11*n)),g=.006,x=7,m=i=>{const a=i*x%1;return .56+((a<.5?a*2:2-a*2)-.5)*.12},o=(i,a,c)=>{const l=Math.acos(1-2*a),d=I(0,we(a)*t-c*k(l)),y=a*p-s;return[T(i*R)*d,y+c*T(l),k(i*R)*d]},h=(i,a)=>{const l=I(.001,U(.999,a)),d=(we(l+.001)-we(l-.001))*t,y=2*.001*p;return a<.001?[0,-1,0]:a>1-.001?[0,1,0]:[T(i*R)*y,-d,k(i*R)*y]},r=x*2*I(1,Math.round(f/x/2)),v=(i,a)=>{const c=(l,d)=>{const y=m(l),w=1-E(1-d,1);return a?y+(1-y)*(1-T((1-w)*Math.PI/2))*0+(1-y)*w:y*(1-w)};e.sheet(i,M.egg,r,W(u),(l,d)=>o(l,c(l,d),0),{n:(l,d)=>h(l,c(l,d))}),e.sheet(i,M.egg,r,W(u),(l,d)=>o(l,c(l,d),g),{n:(l,d)=>h(l,c(l,d)),flip:!0}),e.sheet(i,M.egg,r,[0,1],(l,d)=>o(l,m(l),g*d),{n:()=>[0,a?-1:1,0]})};v("eggBase",!1),v("eggTop",!0);for(const[i,a]of[["chip1",.017],["chip2",.012]]){const c=e.n,l=H(i),d=[[-a,0,-a*.6],[a,.002,-a*.5],[.1*a,0,a]];for(const y of[1,-1])for(const w of d)e.vertex([w[0],w[1]+y*.002,w[2]],[0,y,0],l,M.egg,0,0);e.tri(c,c+1,c+2),e.tri(c+3,c+4,c+5)}}function mt(e,n=!1){const t=new ot;return Ee(t,"L",e),Ee(t,"R",e),nt(t,e),Re(t,"branchA",ae.main.r0,ae.main.r1,J.branchA,e),Re(t,"branchB",ae.side.r0,ae.side.r1,J.branchB,e),$e(t,"budA",M.bud,ae.main.bud,F(26*e)),$e(t,"budB",M.bud,ae.side.bud,F(22*e)),Fe(t,"L",e),Fe(t,"R",e),st(t,e),n||rt(t,e),t}export{ot as K,M,dt as a,ft as b,ut as f,mt as m,vt as p};
