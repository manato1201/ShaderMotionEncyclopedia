// 虹(主虹42°・副虹51°)(GLSL)
// 反太陽点を中心に半径角42°の主虹(外が赤・内が紫)と51°の副虹(色順が逆)を描く。
// 板の uv に対する最小再現で、デモの場面そのものではない。uOn = 0 が比較の off。
// 時間は位相 ph = fract(uTime / uLoop) で進み、ループの頭と尻で絵が一致する。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm2(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; } return v; }
float voroEdge(vec2 p) { vec2 ip = floor(p); vec2 fp = fract(p); float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash21(ip + g), hash21(ip + g + vec2(19.19, 7.7))); vec2 r = g + o - fp; float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; } } }
  return sqrt(f2) - sqrt(f1); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); return length(pa - ba * h); }
float sdBox2(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, vec2(0.0, 0.0))) + min(max(d.x, d.y), 0.0); }

//== vertex ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 spectrum(float x) {
  vec3 c = mix(vec3(0.50, 0.25, 0.85), vec3(0.20, 0.45, 0.95), smoothstep(0.0, 0.3, x));
  c = mix(c, vec3(0.20, 0.85, 0.45), smoothstep(0.3, 0.55, x));
  c = mix(c, vec3(0.98, 0.85, 0.20), smoothstep(0.55, 0.8, x));
  c = mix(c, vec3(0.95, 0.25, 0.18), smoothstep(0.8, 1.0, x));
  return c;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec3 sky = mix(vec3(0.42, 0.55, 0.68), vec3(0.72, 0.80, 0.88), uv.y);
  vec2 center = vec2(0.5, 0.02);
  vec2 p = (uv - center) * vec2(1.6, 1.0);
  float ang = length(p) * 90.0;
  float fade = 0.75 + 0.25 * sin(ph * TAU);
  vec3 col = sky;
  float primary = smoothstep(38.5, 40.0, ang) * smoothstep(45.5, 44.0, ang);
  col = mix(col, spectrum(clamp((ang - 40.0) / 4.0, 0.0, 1.0)), primary * 0.85 * fade * on);
  float secondary = smoothstep(48.5, 50.0, ang) * smoothstep(54.5, 53.0, ang);
  col = mix(col, spectrum(clamp(1.0 - (ang - 50.0) / 4.0, 0.0, 1.0)), secondary * 0.40 * fade * on);
  float scatter = smoothstep(0.97, 0.97 + 0.001, hash21(floor(uv * vec2(90.0, 56.0)) + floor(ph * 5.0)));
  col = mix(col, spectrum(hash21(floor(uv * vec2(90.0, 56.0)))), scatter * (1.0 - on) * 0.8);
  float ground = smoothstep(0.10, 0.08, uv.y);
  return mix(col, vec3(0.30, 0.42, 0.30), ground);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
