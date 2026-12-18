// リトポロジー(四角形エッジフロー)(GLSL)
// 頭の輪郭の中で、流れのない三角形の網と起伏に沿う四角形ループの境目を進める。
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
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.16, 0.18, 0.24), vec3(0.32, 0.36, 0.44), uv.y);
  float head = length(p * vec2(1.18, 0.95)) - 0.40;
  vec3 skin = vec3(0.78, 0.68, 0.60);
  vec3 col = mix(bg, skin, smoothstep(0.01, -0.01, head));
  float boundary = mix(-0.55, 0.55, fract(ph * 1.0)) ;
  float useQuad = smoothstep(boundary - 0.02, boundary + 0.02, p.x) * on;
  vec2 tri = vec2(p.x + p.y * 0.7, p.y - p.x * 0.4) * 16.0;
  float triLine = smoothstep(0.06, 0.0, min(abs(fract(tri.x) - 0.5), abs(fract(tri.y) - 0.5)) - 0.40);
  float r = length(p * vec2(1.18, 0.95));
  float a = atan(p.y, p.x);
  float ringLine = smoothstep(0.05, 0.0, abs(fract(r * 13.0) - 0.5) - 0.42);
  float spokeLine = smoothstep(0.05, 0.0, abs(fract(a / TAU * 24.0) - 0.5) - 0.42);
  float quadLine = max(ringLine, spokeLine);
  float lineAmt = mix(triLine, quadLine, useQuad);
  float inside = smoothstep(0.0, -0.02, head);
  return mix(col, vec3(0.10, 0.14, 0.22), lineAmt * inside * 0.85);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
