// 輪状配置(放射状の花びら)(GLSL)
// 角度を12等分・8等分する区画へ折り返して花びらを輪状に繰り返す。offは一直線の列。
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
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
float petal(vec2 q) {
  float d = length((q - vec2(0.0, 0.16)) * vec2(1.9, 1.0)) - 0.16;
  return smoothstep(0.015, -0.015, d);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.14, 0.22, 0.18), vec3(0.30, 0.42, 0.32), uv.y);
  float rot = sin(ph * TAU) * 0.12;
  float r = length(p);
  float a = atan(p.y, p.x) + rot;
  float sector12 = fract(a / TAU * 12.0) - 0.5;
  vec2 qOuter = vec2(sector12 * r * 1.9, r - 0.30);
  float outer = petal(qOuter);
  float sector8 = fract(a / TAU * 8.0 + 0.5) - 0.5;
  vec2 qInner = vec2(sector8 * r * 2.4, r - 0.13);
  float inner = petal(qInner * 1.35);
  float ring = max(outer, inner);
  float rowIdx = floor((p.x + 0.8) / 0.16);
  float row = petal(vec2(fract((p.x + 0.8) / 0.16) - 0.5, p.y * 1.4) * vec2(0.16, 1.0) * 3.2);
  float m = mix(row, ring, on);
  vec3 col = mix(bg, vec3(0.93, 0.62, 0.74), m);
  col = mix(col, vec3(0.98, 0.80, 0.30), smoothstep(0.09, 0.06, r) * on);
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
