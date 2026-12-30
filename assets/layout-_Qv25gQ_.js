import{j as b}from"./spring-COzDYhIj.js";const{PI:h}=Math,t=h*2,e={x:22.5,y:32.5,p:2.35},a=48,R=24,$=3.2,v=1.6,s=20,u=.8,x=1.3,y=`
vec4 sole[${a/4}];
float soleAway(vec2 at, vec4 a, vec4 b) {
  vec2 d = at - a.xy; float p = dot(d, a.zw), q = dot(d, vec2(-a.w, a.z)) - b.z * (sqrt(${s*s}. + p * p) - ${s}.), e = max(b.x - p, p - b.y), r = max(e, 0.) + ${$} * log(1. + exp(-abs(e) / ${$}));
  return sqrt(q * q + r * r + ${(v*v).toFixed(4)});
}
float soleRidge(vec2 at) {
  float d = soleAway(at, sole[2], sole[3]), near = 1.;
  if (sole[0].w > 0.) { float e = soleAway(at, sole[4], sole[5]); d = min(d, e) - sole[0].w * log(1. + exp(-abs(d - e) / sole[0].w)); }
  float f = d / sole[0].x + sole[0].z;
  for (int i = ${R/4}; i < ${a/4}; i++) if (sole[i].z != 0.) { vec2 v = at - sole[i].xy; float r = dot(v, v); if (r > 0.) f += sole[i].z * atan(v.y, v.x) * ${1/t}; near *= r / (r + 1.4); }
  vec2 k = abs(at) / vec2(${e.x}, ${e.y}), u = pow(k, vec2(${e.p-1}));
  float a = acos(cos(fract(f) * ${t}) * sqrt(near)) * ${1/t} * sole[0].x - sole[0].y, b = ${u} - (1. - dot(k, u)) / max(${e.p} * length(u / vec2(${e.x}, ${e.y})), .02);
  return -max(a, b) - ${x} * log(1. + exp(-abs(a - b) / ${x}));
}
float soleHeight(vec2 at) { return smoothstep(-.3, 1.3, soleRidge(at)); }
`,w=(()=>{const l=b.length*4,r=l+1,c=r+3,n=c+3,f=n+1,p=f+1,d=19,i=p+d*2,o=i+1;return{look:l,branchA:r,branchB:c,spot:n,ground:f,blocks:p,count:d,gaze:i,face:o,page:o+10,mind:o+11,born:o+12,food:o+13+a/4,width:o+15+a/4}})(),m={body:0,head:1,upperL:2,foreL:3,handL:4,upperR:5,foreR:6,handR:7,ball:8,cup:9,cup2:10,wall:11,lamp:12,thighL:13,shinL:14,footL:15,thighR:16,shinR:17,footR:18};export{m as B,a as N,y as R,e as S,w as l};
