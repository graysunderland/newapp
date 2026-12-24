const o={value:0},l={value:0},t=`
vec3 moonlit(vec3 l, float own, float k) {
  float y = dot(l, vec3(.2126, .7152, .0722)); own = max(own, smoothstep(.16, .42, l.g - max(l.r, l.b)));
  vec3 n = mix(vec3(1.), l / max(y, .002), .42) * vec3(.66, .82, 1.22) * (.27 * y * y + .012 * y);
  return mix(l, mix(n, l, own), k);
}`;export{l as M,o as N,t as m};
