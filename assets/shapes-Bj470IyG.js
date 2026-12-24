import{B as Ee,b as ze,N as De,H as fe,a as q,g as ge,W as Oe,A as Ke,h as Ue,i as xe,L as Qe,T as ee}from"./spring-Cha6sn2Z.js";import{l as R,B as D}from"./layout-CkAuXiHE.js";const Ge=Ee.map(e=>e==="body"||["neck","pelvis"].includes(e)?0:/^(thigh|shin)/.test(e)?e.endsWith("L")?9:10:e.startsWith("foot")?e.endsWith("L")?11:12:["head","face","antenna","branchA","branchB","budA","budB"].includes(e)?1:De.includes(e)?e.endsWith("L")?2:3:e==="ball"||e.startsWith("egg")||e.startsWith("chip")?4:e==="cup"||e==="stand"?5:e==="cup2"?6:e==="wall"?7:8),ie=e=>Number.isInteger(e)?e+".":String(e),He={body:0,head:1,upperL:2,foreL:2,handL:2,upperR:3,foreR:3,handR:3,ball:4,cup:5,cup2:6,wall:7,lamp:8,thighL:9,shinL:9,footL:11,thighR:10,shinR:10,footR:12},le=["shinL","shinR","footL","footR"],he=["upperL","upperR","foreL","foreR"],Ve={0:le,1:[...le,"thighL","thighR"],2:[...le,"upperR"],3:[...le,"upperL"],9:[...he,"footR"],10:[...he,"footL"],11:he,12:he},we=(e,a=Ve[e]??[])=>Object.keys(D).reduce((t,r)=>He[r]===e||a.includes(r)?t:t|1<<D[r],0),Xe=~["cup","cup2","wall","lamp"].reduce((e,a)=>e|1<<D[a],0),Be=`
#ifdef PAGE
#define ONLY(x) ((x) & ${Xe})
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
`,ve=`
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
  for (int i = 0; i < ${R.count}; i++) {
    if ((see >> i & 1) == 0) continue;
    vec4 a = T(${R.blocks} + i * 2);
    if (a.w <= 0.) continue;
    vec4 b = T(${R.blocks} + 1 + i * 2);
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
  vec4 at = T(${R.blocks}), size = T(${R.blocks+1});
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
`,Fe=`
uniform vec4 sheet;
vec4 place(vec4 at) {
  if (sheet.x <= 0.) return at;
  vec4 g = T(${R.page});
  return vec4((at.xy - sheet.yz * at.w) * g.z + g.xy * at.w, at.z * sheet.x + at.w * ((2. * g.w + 1.) * sheet.x - 1.), at.w);
}
`,st=`
${ue}
uniform mat4 view, lens;
uniform vec3 eye;
${Fe}
in vec3 position, normal;
in vec4 tag;
out vec3 vP, vN, vL, vE;
flat out ivec4 vI;
flat out vec2 vX;
flat out vec3 vEye;
const int FAMILY[${Ee.length}] = int[](${Ge.join(",")}), SEES[13] = int[](${Array.from({length:13},(e,a)=>we(a)).join(",")});
${Be}
/* Shadows this soft are worked out at the corners of its triangles, and nobody can tell. At every pixel they would be most of what a robot costs. */
out vec3 vO;
${ve}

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
    int o = way == 3 ? ${R.branchA} : ${R.branchB};
    vec4 a = T(o), c = T(o + 1), d = T(o + 2); vec3 s = vec3(a.w, c.w, 0.);
    float t = p.y, u = 1. - t;
    vec3 at = u * u * u * s + 3. * u * u * t * a.xyz + 3. * u * t * t * c.xyz + t * t * t * d.xyz;
    vec3 go = normalize(u * u * (a.xyz - s) + 2. * u * t * (c.xyz - a.xyz) + t * t * (d.xyz - c.xyz));
    vec3 x = normalize(cross(go, vec3(0., 0., 1.))), z = cross(x, go);
    n = x * normal.x + z * normal.z;
    p = at + (x * position.x + z * position.z) * (d.w > 0. ? d.w : 1.);
  }
  vec4 q = vec4(p, 1.), spot = T(${R.spot}); float rise = T(${R.look}).z;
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
  gl_Position = place(lens * view * vec4(vP.x + spot.x, vP.y * rise, vP.z + spot.y, 1.));
}
`,ct=`
${ue}
uniform vec3 budColour;
uniform float far;
uniform vec4 sheet;
uniform float night;
uniform sampler2D album;
in vec3 vP, vN, vL, vE;
flat in ivec4 vI;
flat in vec2 vX;
flat in vec3 vEye;
in vec3 vO;
out vec4 colour;
${ve}

/* A robot has it from its corners. The things round it have long flat sides with no corners where it matters, so theirs is worked out here. */
vec2 open(vec3 p, vec3 n, int own, bool ground) {
  if (own < 4 || own > 8) return vO.xy;
  int see = 0; for (int i = 0; i < ${R.count}; i++) if (int(T(${R.blocks} + 1 + i * 2).w) != own) see |= 1 << i;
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

void main() {
  row = vI.x; int m = vI.y;
  vec3 V = normalize(vEye - vP), N = normalize(vN);
  vec4 look = T(${R.look});
  float nv = clamp(dot(N, V), 0., 1.), tint = vX.x, green = vI.w == ${ze("budB")} ? look.w : look.x;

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
  else if (m == 11) { c = T(${R.face+7}).w > .5 ? T(${R.face+8}).rgb : vec3(.0070, .0077, .0090); rough = .5; shine = .035; }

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
    vec2 g = vL.xy - vec2(0., ${ie(fe.y)});
    vec3 L = normalize(vE);
    g -= L.xy / max(L.z, .3) * .008;
    vec4 e1 = T(${R.gaze});
    /* One pixel wide, measured on the glass. Measured on the eye itself it goes wrong in the middle of the arch. */
    vec2 gx = dFdx(g), gy = dFdy(g); float w = max(.8 * sqrt(dot(gx, gx) + dot(gy, gy)), 1e-5);
    vec4 c0 = T(${R.face}), l0 = T(${R.face+1}), l1 = T(${R.face+2}), r0 = T(${R.face+3}), r1 = T(${R.face+4}), mo = T(${R.face+5}), m1 = T(${R.face+6}), ch = T(${R.face+7});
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
      vec4 a = T(${R.blocks} + i * 2); if (a.w <= 0.) continue;
      vec4 b = T(${R.blocks+1} + i * 2);
      seen = max(seen, covers(vP, R, .10, a.xyz, b.xyz - a.xyz, a.w) * (i == 8 ? .1 : 1.));
    }
#endif
    float room = .012 + .27 * box(R, .55) + .022 * smoothstep(-.05, -.8, R.y) + .10 * pow(1. - nv, 2.);
    col = vec3(.0011, .0012, .0015) + F * mix(room, .17, seen) * mix(.5, 1., o.x) * vec3(.98, 1., 1.03);
    col += c0.rgb * glow * .10 + vec3(.95, .16, .22) * cheek;
    /* Its brain, or anything else that is a picture, lit under the same glass. */
    vec4 pic = T(${R.mind});
    if (pic.w > .002) { vec4 b = texture(album, pic.xy + clamp(g / vec2(${ie(q.w)}, ${ie(q.h)}) + .5, 0., 1.) * pic.z); vec3 l = b.rgb / max(b.a, 1e-4); l = mix(l / 12.92, pow((l + .055) / 1.055, vec3(2.4)), step(.04045, l)); col = mix(col, l, b.a * pic.w); }
    col = mix(col, c0.rgb, max(on, lips)); col = mix(col, vec3(.92, .13, .20), tng);
    vec4 wet = T(${R.face+9});
    if (wet.x > .02) { float t = min(tear(pr, wet.xyz, 0.), tear(pl, wet.xyz, 1.)); col += vec3(.04, .35, .7) * .16 * exp(-max(t, 0.) * 30.) * wet.x; col = mix(col, mix(vec3(.10, .50, .95), vec3(.62, .9, 1.), smoothstep(-.004, -.022, t)), clamp(.5 - t / w, 0., 1.)); }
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
      float h = abs(vL.y - ${ie(ge.seam)}), w = fwidth(vL.y);
      col *= 1. - .42 * (1. - smoothstep(.0012, .0012 + w * 1.2, h)) * min(1., .0036 / w);
    }
    if (m == 9) col = vec3(.93, .925, .91);
  }

  /* On a page there is nothing behind it but the page. */
  if (sheet.x > 0.) { float a = 1. - look.y; colour = vec4((encode(col) + grain(gl_FragCoord.xy) / 255.) * a, a); return; }
  /* Far things thin out into the white. */
  float mist = smoothstep(far, far * 2.6, length(vEye - vP)) * .55;
  /* The ones that got it keep a hint of green when they step back. */
  float pale = max(m == 4 ? look.y * (1. - .4 * green * step(look.y, .9)) : look.y, mist);
  col = mix(col, vec3(1.), pale);
  colour = vec4(encode(col) + grain(gl_FragCoord.xy) / 255., 1.);
}
`,it=`
${ue}
uniform mat4 view, lens;
${Fe}
uniform vec3 eye;
uniform float far;
in vec3 position;
out vec3 vP, vO;
out vec2 vQ;
flat out int vRow, vNear;
flat out float vUp;
${ve}
${Be}
void main() {
  row = gl_InstanceID;
  vRow = row; vec4 spot = T(${R.spot});
  /* It goes where the robot goes, and is only as big as the shadow. Below zero it is for a ball. */
  vec3 at = T(${R.ground}).xyz; float up = max(at.z, 0.);
  vec2 wide = at.z < 0. ? vec2(.5, .42) : vec2(1.8 - .2 * up, 1.4), mid = at.z < 0. ? vec2(.06, -.08) : at.xy + vec2(.6 - .18 * up, -.82 - .35 * up);
#ifdef FAR
  int all = ONLY(${we(-1,["upperL","upperR","foreL","foreR","shinL","shinR"])});
#else
  int all = ONLY(${we(-1,["upperL","upperR"])});
#endif
  int near = 0; vec2 lo = vec2(1e3), hi = vec2(-1e3);
  for (int i = 0; i < ${R.count}; i++) {
    if ((all >> i & 1) == 0) continue;
    vec4 a = T(${R.blocks} + i * 2), b = T(${R.blocks} + 1 + i * 2);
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
`,lt=`
${ue}
uniform vec4 sheet;
uniform float night;
in vec3 vP, vO;
in vec2 vQ;
flat in int vRow, vNear;
flat in float vUp;
out vec4 colour;
${ve}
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
  colour = vec4(encode(c) + grain(gl_FragCoord.xy) / 255., 1.);
  /* On a page, only what has to be laid over it. */
  if (sheet.x > 0.) { float m = min(colour.r, min(colour.g, colour.b)); colour = vec4((colour.rgb - m) * (1. - night), 1. - m); }
}
`,P={shell:0,rubber:1,glass:2,twig:3,bud:4,ball:5,cup:6,egg:7,lamp:8,lightA:9,wall:10,accent:11},X={curl:1,stretch:2,branchA:3,branchB:4},A=Math.PI*2,{abs:Q,cos:k,sin:$,pow:E,sign:je,hypot:K,max:T,min:U}=Math,ne=e=>{const a=new Map;return t=>{let r=a.get(t);return r===void 0&&a.set(t,r=e(t)),r}};class Je{n=0;m=0;pos=new Float32Array(3*4096);nor=new Int8Array(3*4096);tag=new Uint8Array(4*4096);idx=new Uint32Array(3*8192);vertex(a,t,r,m,v,p,g=1){const x=this.n++,d=127*g/(K(t[0],t[1],t[2])||1);if(x*3+3>this.pos.length){const n=i=>{const l=new i.constructor(i.length*2);return l.set(i),l};this.pos=n(this.pos),this.nor=n(this.nor),this.tag=n(this.tag)}const{pos:o,nor:h,tag:c}=this,f=x*3,s=x*4;return o[f]=a[0],o[f+1]=a[1],o[f+2]=a[2],h[f]=Math.round(t[0]*d),h[f+1]=Math.round(t[1]*d),h[f+2]=Math.round(t[2]*d),c[s]=r,c[s+1]=m,c[s+2]=v,c[s+3]=p,x}sheet(a,t,r,m,v,p={}){const g=ze(a),x=this.n,d=.001,o=v,h=p.n??((f,s)=>{const n=m[0],i=m[m.length-1],l=s<=n?n+d*(i-n):s>=i?i-d*(i-n):s,u=o(f+d,l),y=o(f-d,l),w=o(f,U(i,l+d*(i-n))),b=o(f,T(n,l-d*(i-n))),N=[u[0]-y[0],u[1]-y[1],u[2]-y[2]],L=[w[0]-b[0],w[1]-b[1],w[2]-b[2]];return[L[1]*N[2]-L[2]*N[1],L[2]*N[0]-L[0]*N[2],L[0]*N[1]-L[1]*N[0]]}),c=p.flip?-1:1;for(const f of m)for(let s=0;s<r;s++){const n=s/r,i=p.both?.(n,f),l=i?i[0]:o(n,f);this.vertex(l,i?i[1]:h(n,f),g,t,p.way??0,p.w?Math.round(p.w(f,l)*255):0,c)}for(let f=0;f<m.length-1;f++)for(let s=0;s<r;s++){const n=x+f*r+s,i=x+f*r+(s+1)%r;this.tri(n,i,i+r),this.tri(n,i+r,n+r)}}tri(a,t,r){const m=this.pos,v=this.nor,p=a*3,g=t*3,x=r*3,d=m[p],o=m[p+1],h=m[p+2],c=m[g]-d,f=m[g+1]-o,s=m[g+2]-h,n=m[x]-d,i=m[x+1]-o,l=m[x+2]-h,u=f*l-s*i,y=s*n-c*l,w=c*i-f*n;if(u*u+y*y+w*w<1e-18)return;const b=this.m++*3;if(b+3>this.idx.length){const F=new Uint32Array(this.idx.length*2);F.set(this.idx),this.idx=F}const N=u*(v[p]+v[g]+v[x])+y*(v[p+1]+v[g+1]+v[x+1])+w*(v[p+2]+v[g+2]+v[x+2]),L=this.idx;L[b]=a,L[b+1]=N>=0?t:r,L[b+2]=N>=0?r:t}}const S=(e,a=0,t=1)=>Array.from({length:e+1},(r,m)=>a+(t-a)*m/e),B=e=>T(6,Math.round(e/2)*2),Te=(e,a,t)=>ne(r=>{const m=Q(k(r)),v=Q($(r));let p=0,g=1,x=0,d=0;for(let o=0;o<40;o++){const h=(p+g)/2,c=1-h;x=e*(c*c*c+3*c*c*h+3*c*h*h*t),d=a*(3*c*c*h*t+3*c*h*h+h*h*h),d*m<x*v?p=h:g=h}return K(x,d)}),pe=(e,a,t)=>ne(r=>E(E(Q(k(r))/e,t)+E(Q($(r))/a,t),-1/t)),oe=(e,a)=>je(e)*E(Q(e),a);function Ze(e,a){const t=[];return e.forEach((r,m)=>{const v=r[2]??0,p=e[m-1],g=e[m+1];if(!v||!p||!g){t.push([r[0],r[1]]);return}let x=p[0]-r[0],d=p[1]-r[1],o=g[0]-r[0],h=g[1]-r[1];const c=K(x,d),f=K(o,h);x/=c,d/=c,o/=f,h/=f;const s=Math.acos(T(-1,U(1,x*o+d*h)))/2,n=U(v/Math.tan(s),c*.499,f*.499),i=n*Math.tan(s),l=x+o,u=d+h,y=K(l,u)||1,w=r[0]+l/y*(i/$(s)),b=r[1]+u/y*(i/$(s)),N=Math.atan2(r[1]+d*n-b,r[0]+x*n-w);let L=Math.atan2(r[1]+h*n-b,r[0]+o*n-w)-N;L>Math.PI&&(L-=A),L<-Math.PI&&(L+=A);for(let F=0;F<=a;F++){const j=N+L*F/a;t.push([w+k(j)*i,b+$(j)*i])}}),t}function V(e,a,t,r,m,v={}){const p=Ze(m,v.arc??4),g=p.length,x=p.map((h,c)=>{const f=p[T(0,c-1)],s=p[c],n=p[U(g-1,c+1)];let i=0,l=0;for(const[u,y]of[[f,s],[s,n]]){const w=K(y[0]-u[0],y[1]-u[1]);w>1e-9&&(i+=(y[0]-u[0])/w/w,l+=(y[1]-u[1])/w/w)}return[l,-i]}),d=v.squash??1,o=S(g-1,0,g-1);e.sheet(a,t,r,o,(h,c)=>{const[f,s]=p[c];return[k(h*A)*f,s,$(h*A)*f*d]},{n:(h,c)=>{const[f,s]=x[c];return[k(h*A)*f,s,$(h*A)*f/d]},way:v.way,w:v.w?h=>v.w(p[h][1]):void 0,flip:v.flip})}function be(e,a,t,r,m,v=[0,0,0],p=[1,1,1],g){const x=Math.round(m/2),d=(o,h)=>{const c=h*Math.PI;return[v[0]+$(c)*k(o*A)*r*p[0],v[1]-k(c)*r*p[1],v[2]+$(c)*$(o*A)*r*p[2]]};e.sheet(a,t,m,S(x),d,{n:(o,h)=>{const c=h*Math.PI;return[$(c)*k(o*A)/p[0],-k(c)/p[1],$(c)*$(o*A)/p[2]]},way:g})}function qe(e,a){const{w:t,h:r,d:m,p:v,front:p,back:g}=fe,x=t/2,d=r/2,o=m/2,h=fe.y,c=fe.z,f=B(76*a),s=q.gap,n=.009,i=q.w/2,l=q.h/2,u=(M,I,z,O)=>z*E(T(0,1-E(Q(M)/x,v)-E(Q(I)/d,v)),1/O),y=(M,I,z,O,Y)=>[v/x*oe(M/x,v-1),v/d*oe(I/d,v-1),Y/O*oe(z/O,Y-1)],w=M=>(M[1]+=h,M[2]+=c,M),b=Te(i+s,l+s,q.k),N=M=>b(M)+n,L=pe(x,d,v),F=ne(M=>Math.asin(E(N(M)/L(M),v/2))),j=(M,I,z,O,Y)=>{const C=M*A,_=Y>0?F(C):0,J=Y>0?_+(Math.PI/2-_)*I:Math.PI/2*(1-I),W=L(C)*E(T(0,$(J)),2/v);return[k(C)*W,$(C)*W,Y*z*E(T(0,k(J)),2/O)]};e.sheet("head",P.shell,f,S(T(5,Math.round(12*a))),null,{both:(M,I)=>{const z=j(M,I,o,p,1),O=y(z[0],z[1],I>.999?0:z[2],o,p);return[w(z),O]}}),e.sheet("head",P.shell,f,S(T(6,Math.round(14*a))),null,{both:(M,I)=>{const z=j(M,I,o,g,-1),O=I>.999?[0,0,-1]:y(z[0],z[1],I<.001?0:z[2],o,g);return[w(z),O]}});const ae=(M,I=0)=>ne(z=>{const Y=M(z),C=k(z)*Y,_=$(z)*Y,J=u(C,_,o,p)-I,W=y(C,_,J,o,p),G=K(W[0],W[1],W[2])||1,re=M(z+.001),ce=M(z-.001),Z=k(z+.001)*re-k(z-.001)*ce,H=$(z+.001)*re-$(z-.001)*ce,se=K(Z,H);return[C,_,J,W[0]/G,W[1]/G,W[2]/G,H/se,-Z/se]}),$e=([M,I,z,O,Y,C,_,J],W,G,re,ce=0)=>{const Z=$(re),H=k(re),se=_*W,Me=J*W;return[[M+se*G*Z-O*G*(1-H),I+Me*G*Z-Y*G*(1-H),z-C*G*(1-H)-ce],[O*H+se*Z,Y*H+Me*Z,C*H]]},Se=ae(N),de=(M,I)=>$e(Se(M*A),-1,n,I*Math.PI/2);e.sheet("head",P.shell,f,S(T(2,Math.round(4*a))),null,{both:(M,I)=>{const[z,O]=de(M,I);return[w(z),O]}}),e.sheet("head",P.rubber,f,[0,1],null,{both:(M,I)=>{const[z,O]=de(M,1);return z[2]-=.045*I,[w(z),O]}}),e.sheet("head",P.rubber,f,[0,1],null,{both:(M,I)=>{const[z,O]=de(M,1);return[w([z[0]+O[0]*.03*I,z[1]+O[1]*.03*I,z[2]-.045]),[0,0,1]]}});const me=.009,ke=Te(i,l,q.k),Ye=ae(M=>ke(M)-me,.0015),Ce=(M,I)=>{const z=M*A;if(I>1)return $e(Ye(z),1,me,(U(I,2)-1)*Math.PI/2,I>2?(I-2)*.03:0);const O=(ke(z)-me)*I,Y=k(z)*O,C=$(z)*O,_=u(Y,C,o,p)-.0015;return[[Y,C,_],y(Y,C,_,o,p)]},We=T(4,Math.round(10*a)),_e=T(2,Math.round(4*a));e.sheet("face",P.glass,f,[...S(We),...S(_e,1,2).slice(1),3],null,{both:(M,I)=>{const[z,O]=Ce(M,I);return[w(z),O]}})}function et(e,a){const{base:t,waist:r,top:m,lo:v,hi:p,tilt:g,seam:x}=ge,d=ge.w/2,o=B(76*a),h=Math.asin(E((r-x)/(r-t),v/2)),c=Math.PI/2,f=ne(s=>{const n=s<0?v:p,i=$(Q(s));return[d*E(T(0,k(s)),2/n),s<0?r-(r-t)*E(i,2/n):r+(m-r)*E(i,2/n)]});e.sheet("body",P.shell,o,S(B(32*a)),(s,n)=>{const[i,l]=f(-h+(h+c)*n);return[k(s*A)*i,l,$(s*A)*i]}),e.sheet("pelvis",P.shell,o,S(B(20*a)),(s,n)=>{const[i,l]=f(-c+(c-h)*n),u=$(s*A)*i;return[k(s*A)*i,l+g*u*E(T(0,(x-l)/(x-t)),1.35),u]}),V(e,"neck",P.rubber,B(36*a),[[.06,-.09],[xe.r-.004,-.085,.02],[xe.r,0,.05],[xe.r-.006,.07,.02],[.05,.075]],{arc:a>.6?4:2})}function Pe(e,a,t,r,m,v){const p=B(18*v),g=T(8,Math.round(24*v));e.sheet(a,P.twig,p,S(g),(x,d)=>{const o=(t+(r-t)*d)*(d>.995?.02:1)+.006*E(T(0,1-d/.12),2);return[k(x*A)*o,d,$(x*A)*o]},{n:x=>[k(x*A),0,$(x*A)],way:m})}function te(e,a,t,r,m,v=44){const{w:p,d:g,y0:x,y1:d,belly:o=.5,lo:h=2.6,hi:c=2.6,p:f=2.25,z:s=0,from:n=0,to:i=1}=r,l=x+(d-x)*o,u=pe(p/2,g/2,f);e.sheet(a,t,B(v*m),S(B(v*.46*m*(i-n)),n,i),(y,w)=>{const b=(w-.5)*Math.PI,N=$(b),L=y*A,F=u(L)*E(T(0,k(b)),2/(b<0?h:c));return[k(L)*F,b<0?l-(l-x)*E(-N,2/h):l+(d-l)*E(N,2/c),s+$(L)*F]})}function Ie(e,a,t,r,m,v){const p=t.length-1,[g,x,d]=t[0],[o,h,c]=t[p],f=U(x,d)*v,s=U(h,c)*v,n=g-f,i=o+s,l=(y,w)=>{let b=0;for(;b<p-1&&y>t[b+1][0];)b++;const[N,L]=[t[b],t[b+1]],F=T(0,U(1,(y-N[0])/(L[0]-N[0])));return N[w]+(L[w]-N[w])*F*F*(3-2*F)},u=y=>E(T(0,1-E(T(0,y),2.2)),1/2.2);e.sheet(a,P.shell,B(32*r),S(B(22*r)),(y,w)=>{const b=n+(i-n)*(.5-.5*k(w*Math.PI)),N=y*A,L=b<g?u((g-b)/f):b>o?u((b-o)/s):1,F=l(b,1)/2*L,j=l(b,2)/2*L;if(F<1e-6)return[0,b,0];const ae=E(E(Q(k(N))/F,m)+E(Q($(N))/j,m),-1/m);return[k(N)*ae,b,$(N)*ae]})}function Le(e,a,t){const r=`upper${a}`,m=`fore${a}`,{x:v,y:p,z:g,upper:x,fore:d,r:o}=Ke,h=a==="L"?1:-1;e.sheet("body",P.rubber,B(30*t),S(B(8*t),.2,.66),(c,f)=>{const s=h*c*A,n=f*Math.PI,i=o*1.13;return[h*(v-o*.5+k(n)*o*.34),p-o*.02+$(n)*k(s)*i,g+$(n)*$(s)*i]}),Ie(e,r,[[o*.02,o*1.84,o*1.76],[x*.55,o*1.94,o*1.8],[x-o*.62,o*1.9,o*1.76]],t,2.2,.46),te(e,m,P.rubber,{w:o*1.74,d:o*1.6,y0:-o*.86,y1:o*.86,lo:2.1,hi:2.1,p:2.1},t,28),Ie(e,m,[[o*.62,o*1.9,o*1.76],[d*.55,o*2.06,o*1.9],[d-o*.34,o*2.2,o*2]],t,2.35,.3),te(e,m,P.rubber,{w:o*1.8,d:o*1.62,y0:d-o*.5,y1:d+o*.42,lo:3,hi:3,p:2.3,from:.5},t,26),tt(e,a,t)}function Re(e,a,t,r,m,v,p,g){const d=.003+.003/t,o=.24;e.sheet(a,P.accent,B(T(9,20*t)),t>.6?[0,.4,.76,.88,.96,1,1.05]:[0,.5,.82,1,1.05],(h,c)=>{const f=h*A,s=k(f)*m*c,n=r+$(f)*v*c;return[s,n,p(s,n)+(c>1?-d:.0045*Math.sqrt(T(0,1-T(0,(c-1+o)/o)**2)))]},{way:g})}function tt(e,a,t){const{palm:r,thick:m,middle:v,digit:p,r:g}=Ue,x=`palm${a}`,d=2.25,o=pe(r,r*.94,2.2),h=t>.6?8:5,c=ne(f=>{const s=f*Math.PI;return[E(T(0,$(s)),2/d),-m*oe(k(s),2/d)]});e.sheet(x,P.rubber,B(26*t),S(B(14*t)),(f,s)=>{const n=f*A,i=o(n)*c(s)[0];return[k(n)*i,v+$(n)*i,-c(s)[1]]}),Re(e,x,t,v,r*.62,r*.59,(f,s)=>m*E(T(0,1-E(K(f,s-v)/o(Math.atan2(s-v,f)),d)),1/d));for(const[f,s,n]of[[`finger1${a}`,p,g],[`finger2${a}`,p,g],[`thumb${a}`,p*.94,g*1.02]]){const i=S(h).map(u=>[n*$(u*Math.PI/2),-.03+n*.8*(1-k(u*Math.PI/2))]),l=S(h).map(u=>[n*k(u*Math.PI/2),s-n+n*$(u*Math.PI/2)]);V(e,f,P.rubber,B(22*t),[...i,[n*1.02,s*.45],...l],{arc:2,way:X.curl}),Re(e,f,t,s-n*1.06,n*.6,n*.7,(u,y)=>Math.sqrt(T(0,n*n-u*u-T(0,y-s+n)**2)),X.curl)}}function Ae(e,a,t){const r=`thigh${a}`,m=`shin${a}`,v=`foot${a}`,{thigh:p,shin:g,wide:x,deep:d,stick:o,foot:h}=Qe,c=p+.115;te(e,r,P.shell,{w:x,d,y0:-.105,y1:c,belly:1-.38,lo:2.15,hi:2.7,p:2.3},t),te(e,r,P.rubber,{w:o*2.5,d:o*2.5,y0:c-.107,y1:c+.013,from:.5},t,32),V(e,m,P.shell,B(30*t),[[0,.05],[o,.05,o*.98],[o,g,o*.98],[0,g]],{arc:t>.6?6:3}),te(e,v,P.accent,{w:h.wide*.95,d:h.long*.965,y0:-.108,y1:-.108+h.high*.6,belly:.4,lo:3.4,hi:3,z:h.ahead,p:2.35,to:.56},t),te(e,v,P.shell,{w:h.wide,d:h.long,y0:-.108+h.sole,y1:-.108+h.high,belly:.3,lo:3.2,hi:2.1,z:h.ahead,p:2.3,from:.3},t)}function Ne(e,a,t,r,m,v,p=P.cup,g=.78){const x=B(44*v),d=t-m,o=t*g,h=v>.6?4:2,c=f=>f>r*.55?1:0;V(e,a,p,x,[[0,.006],[o*.86,.006],[o*.9,0],[o,0,.028],[t,r-1e-4,m*.5],[d,r,m*.5],[o-m,m*1.5,.05],[0,m*1.5]],{arc:h,way:X.stretch,w:c})}function ot(e,a){const t=Oe;be(e,"ball",P.ball,t.ball,B(34*a)),Ne(e,"cup",t.cup.r,t.cup.h,t.cup.wall,a),Ne(e,"cup2",t.cup.r,t.cup.h,t.cup.wall,a);const r=t.wall.w/2,m=t.wall.d/2,v=B(40*T(a,.7)),p=Math.round(8*T(a,.6)),g=5,x=pe(r,m,g),d=(l,u)=>{const y=x(l),w=k(l)*y,b=$(l)*y,N=oe(w/r,g-1)/r,L=oe(b/m,g-1)/m,F=K(N,L);return[w-N/F*u,b-L/F*u,N/F,L/F]},o=l=>{const u=T(0,l)*(Math.PI/2),y=r*.94;return[y*(1-k(u)),1-y+y*$(u),u]},h=[-1,-.98,0,...S(p).slice(1)];e.sheet("wall",P.wall,v,h,(l,u)=>{const[y,w]=u<0?[u<-.99?.006:0,u<-.99?0:.008]:o(u),b=d(l*A,y);return[b[0],w,b[1]]},{n:(l,u)=>{const y=o(u)[2],w=d(l*A,0);return u<0?[w[2],0,w[3]]:[w[2]*k(y),$(y),w[3]*k(y)]},way:X.stretch,w:l=>l>=0?1:0}),e.sheet("wall",P.wall,v,[0,1],(l,u)=>{const[y,w]=o(1),b=d(l*A,y);return[b[0]*(1-u),w,b[1]*(1-u)]},{n:()=>[0,1,0],way:X.stretch,w:()=>1});const c=t.lamp,f=B(44*a),s=a>.6?4:2;V(e,"lamp",P.lamp,f,[[c.r-.013,0,.004],[c.r,0,.006],[c.r*.62,c.h,.032],[.03,c.h+.004,.004],[.028,c.h+.012]],{arc:s}),V(e,"lamp",P.lightA,f,[[0,.014],[c.r-.016,.014],[c.r-.013,0]],{flip:!0}),V(e,"lamp",P.rubber,B(14*a),[[.03,c.h],[.027,c.h+.034,.01],[.0085,c.h+.044,.008],[.0075,c.h+.07],[2e-4,c.h+.27]],{arc:3});const n=t.stand.r,i=.16;V(e,"stand",P.cup,B(38*a),[[0,0],[n,0,.012],[n*.985,.03,.03],[n*.9,.062,.05],[n*.9,.098,.05],[n*.985,i-.026,.03],[n,i,.007],[n*.85,i,.007],[n*.62,i-.045,.04],[0,i-.062]],{arc:a>.6?4:2,way:X.stretch,w:l=>T(0,U(1,(l-.05)/.06))}),nt(e,a)}const ye=e=>{const a=e*2-1;return Math.sqrt(T(0,1-a*a))*(1-.13*a-.045*a*a)};function nt(e,a){const{r:t,half:r}=Oe.egg,m=r*2,v=B(30*a),p=T(6,Math.round(11*a)),g=.006,x=7,d=s=>{const n=s*x%1;return .56+((n<.5?n*2:2-n*2)-.5)*.12},o=(s,n,i)=>{const l=Math.acos(1-2*n),u=T(0,ye(n)*t-i*$(l)),y=n*m-r;return[k(s*A)*u,y+i*k(l),$(s*A)*u]},h=(s,n)=>{const l=T(.001,U(.999,n)),u=(ye(l+.001)-ye(l-.001))*t,y=2*.001*m;return n<.001?[0,-1,0]:n>1-.001?[0,1,0]:[k(s*A)*y,-u,$(s*A)*y]},c=x*2*T(1,Math.round(v/x/2)),f=(s,n)=>{const i=(l,u)=>{const y=d(l),w=1-E(1-u,1);return n?y+(1-y)*(1-k((1-w)*Math.PI/2))*0+(1-y)*w:y*(1-w)};e.sheet(s,P.egg,c,S(p),(l,u)=>o(l,i(l,u),0),{n:(l,u)=>h(l,i(l,u))}),e.sheet(s,P.egg,c,S(p),(l,u)=>o(l,i(l,u),g),{n:(l,u)=>h(l,i(l,u)),flip:!0}),e.sheet(s,P.egg,c,[0,1],(l,u)=>o(l,d(l),g*u),{n:()=>[0,n?-1:1,0]})};f("eggBase",!1),f("eggTop",!0);for(const[s,n]of[["chip1",.017],["chip2",.012]]){const i=e.n,l=ze(s),u=[[-n,0,-n*.6],[n,.002,-n*.5],[.1*n,0,n]];for(const y of[1,-1])for(const w of u)e.vertex([w[0],w[1]+y*.002,w[2]],[0,y,0],l,P.egg,0,0);e.tri(i,i+1,i+2),e.tri(i+3,i+4,i+5)}}function ht(e,a=!1){const t=new Je;return Le(t,"L",e),Le(t,"R",e),qe(t,e),Pe(t,"branchA",ee.main.r0,ee.main.r1,X.branchA,e),Pe(t,"branchB",ee.side.r0,ee.side.r1,X.branchB,e),be(t,"budA",P.bud,ee.main.bud,B(26*e)),be(t,"budB",P.bud,ee.side.bud,B(22*e)),Ae(t,"L",e),Ae(t,"R",e),et(t,e),a||ot(t,e),t}export{Je as K,P as M,ct as a,it as b,lt as f,ht as m,st as p};
