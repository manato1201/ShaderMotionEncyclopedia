// 枝分かれする樹木(空間占拠)(GLSL)
// 誘引点へ枝先が伸びて枝分かれする成長の見た目を、枝の区画を順に現して近似する。誘引点260個のシミュレーション本体はデモ側。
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
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - vec2(0.5, 0.08)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.55, 0.68, 0.82), vec3(0.84, 0.90, 0.95), uv.y);
  vec3 col = mix(bg, vec3(0.36, 0.52, 0.30), smoothstep(0.02, 0.0, p.y));
  float grow = smoothstep(0.03, 0.80, ph) * (1.0 - smoothstep(0.94, 1.0, ph));
  float trunk = sdSeg(p, vec2(0.0, 0.0), vec2(0.0, 0.34)) - 0.035;
  col = mix(col, vec3(0.36, 0.25, 0.16), smoothstep(0.006, -0.006, trunk));
  float branches = 1.0;
  float leaves = 0.0;
  for (int i = 0; i < 28; i++) {
    float fi = float(i);
    float h1 = hash21(vec2(fi, 11.0));
    float h2 = hash21(vec2(fi, 23.0));
    float level = floor(fi / 7.0);
    vec2 start = vec2((h1 - 0.5) * 0.16 * level, 0.30 + level * 0.13);
    vec2 end = start + vec2((h2 - 0.5) * 0.55, 0.16 + h1 * 0.10);
    float reveal = smoothstep(fi / 28.0, fi / 28.0 + 0.08, grow);
    float seg = sdSeg(p, start, mix(start, end, reveal)) - (0.020 - level * 0.004);
    branches = min(branches, seg + (1.0 - reveal) * 10.0);
    leaves = max(leaves, smoothstep(0.11, 0.03, length(p - end)) * reveal);
  }
  float sparse = sdSeg(p, vec2(0.0, 0.30), vec2(-0.30, 0.62)) - 0.022;
  sparse = min(sparse, sdSeg(p, vec2(0.0, 0.34), vec2(0.32, 0.66)) - 0.022);
  float branchD = mix(sparse, branches, on);
  col = mix(col, vec3(0.30, 0.48, 0.24), leaves * 0.75 * on);
  col = mix(col, vec3(0.36, 0.25, 0.16), smoothstep(0.006, -0.006, branchD));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
