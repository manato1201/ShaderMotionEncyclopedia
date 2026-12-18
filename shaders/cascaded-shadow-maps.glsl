// カスケードシャドウ(近い影は細かく、遠い影は粗く)(GLSL)
// 並木道の影の座標を距離帯(カスケード)ごとの解像度へ量子化し、手前だけ細かい影になる様子を比べる。デモ本体は512²描画と手前の描き直しによる近似。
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
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
varying vec2 vUv;
float treeShadow(vec2 q) {
  float s = 0.0;
  for (int i = 0; i < 7; i++) {
    float z = 0.12 + float(i) * 0.13;
    float sc = 1.0 - float(i) * 0.07;
    vec2 c1 = vec2(0.30 - 0.16 * z + 0.05, z);
    vec2 c2 = vec2(0.70 + 0.16 * z + 0.05, z + 0.04);
    float r = 0.055 * sc;
    s = max(s, smoothstep(r, r * 0.55, length((q - c1) * vec2(1.0, 1.9))));
    s = max(s, smoothstep(r, r * 0.55, length((q - c2) * vec2(1.0, 1.9))));
  }
  return s;
}
vec3 shade(vec2 uv, float ph, float on) {
  float sway = sin(ph * TAU) * 0.004;
  vec2 q = uv + vec2(sway, 0.0);
  float depth = 1.0 - uv.y;
  float band = floor(clamp(depth * 4.0, 0.0, 3.99));
  float resOn = 220.0 / (1.0 + band * 1.6);
  float res = mix(36.0, resOn, on);
  vec2 qq = (floor(q * res) + 0.5) / res;
  float sh = treeShadow(qq);
  vec3 ground = mix(vec3(0.45, 0.58, 0.36), vec3(0.55, 0.66, 0.42), uv.y);
  float road = smoothstep(0.10, 0.085, abs(uv.x - 0.5) * (0.35 + uv.y));
  ground = mix(ground, vec3(0.78, 0.70, 0.53), road);
  return ground * (1.0 - sh * 0.55);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
