// 樹枝状に育つ霜の結晶(GLSL)
// 枝先ほど伸びる霜の樹枝の見た目を、角度方向のノイズで枝分かれさせて育てる近似。粒子850個の格子シミュレーション本体はデモ側。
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
  vec3 bg = mix(vec3(0.08, 0.14, 0.24), vec3(0.20, 0.32, 0.46), uv.y);
  float grow = smoothstep(0.05, 0.75, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
  float r = length(p);
  float a = atan(p.y, p.x);
  float branch = noise2(vec2(a * 2.2, r * 5.0 - grow * 1.5));
  float branch2 = noise2(vec2(a * 5.5 + 7.0, r * 11.0));
  float reach = 0.46 * grow * (0.45 + 0.75 * branch);
  float frost = smoothstep(reach, reach - 0.05, r) * smoothstep(0.42, 0.72, branch * 0.65 + branch2 * 0.45);
  float scatter = smoothstep(0.985, 0.985 + 0.001, hash21(floor(uv * vec2(160.0, 100.0)) + floor(ph * 4.0)));
  float amt = mix(scatter * 0.8, frost, on);
  vec3 col = mix(bg, vec3(0.88, 0.94, 1.0), clamp(amt, 0.0, 1.0));
  return col + vec3(0.10, 0.16, 0.22) * frost * on;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
