// 六方向の環境光(アンビエントキューブ)(GLSL)
// 法線の成分の二乗を重みに±X・±Y・±Z六色を混ぜるアンビエントキューブを、回る球面の法線で評価する。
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.36, 0.30, 0.24), vec3(0.62, 0.68, 0.74), uv.y);
  float r2 = dot(p, p) / 0.16;
  if (r2 > 1.0) return bg;
  vec3 n = vec3(p.x / 0.4, p.y / 0.4, sqrt(max(1.0 - r2, 0.0)));
  float a = ph * TAU; float ca = cos(a); float sa = sin(a);
  n = vec3(ca * n.x + sa * n.z, n.y, -sa * n.x + ca * n.z);
  vec3 w = n * n;
  vec3 six = vec3(0.37, 0.62, 0.85) * max(n.x, 0.0) * w.x
           + vec3(0.88, 0.54, 0.30) * max(-n.x, 0.0) * w.x
           + vec3(0.74, 0.85, 0.96) * max(n.y, 0.0) * w.y
           + vec3(0.48, 0.32, 0.21) * max(-n.y, 0.0) * w.y
           + vec3(0.95, 0.85, 0.66) * max(n.z, 0.0) * w.z
           + vec3(0.24, 0.31, 0.43) * max(-n.z, 0.0) * w.z;
  six = six / max(w.x + w.y + w.z, 0.0001);
  vec3 hemi = mix(vec3(0.48, 0.32, 0.21), vec3(0.74, 0.85, 0.96), n.y * 0.5 + 0.5);
  vec3 amb = mix(hemi, six, on);
  float dif = max(dot(normalize(vec3(p.x / 0.4, p.y / 0.4, sqrt(max(1.0 - r2, 0.0)))), normalize(vec3(-0.45, 0.8, 0.55))), 0.0);
  return vec3(0.91, 0.89, 0.85) * (amb * 1.18 + vec3(1.0, 0.96, 0.9) * dif * 0.32);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
