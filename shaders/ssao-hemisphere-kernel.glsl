// 窪みに陰が集まる(SSAO)(GLSL)
// 深度場へ半球カーネル32サンプルを散らし、遮蔽の割合で窪みと接地面を暗くする。デモ本体は陰ブロブによる近似。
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
float sceneDepth(vec2 q) {
  float bowl = smoothstep(0.30, 0.10, length((q - vec2(0.62, 0.55)) * vec2(1.4, 1.0)));
  float bust = smoothstep(0.34, 0.12, length((q - vec2(0.34, 0.52)) * vec2(1.5, 0.9)));
  float table = smoothstep(0.34, 0.30, q.y);
  return max(max(bowl * 0.8, bust), table * 0.45);
}
vec3 shade(vec2 uv, float ph, float on) {
  float sway = sin(ph * TAU) * 0.01;
  vec2 q = uv + vec2(sway, 0.0);
  float depth = sceneDepth(q);
  vec3 base = mix(vec3(0.62, 0.64, 0.68), vec3(0.86, 0.84, 0.80), depth);
  base = mix(base, vec3(0.55, 0.42, 0.30), smoothstep(0.34, 0.30, q.y));
  float occlusion = 0.0;
  for (int i = 0; i < 32; i++) {
    float fi = float(i);
    float ang = hash21(vec2(fi, 7.0)) * TAU;
    float rad = (0.25 + 0.75 * hash21(vec2(fi, 13.0))) * 0.09;
    vec2 off = vec2(cos(ang), abs(sin(ang)) * 0.7) * rad;
    float sampleDepth = sceneDepth(q + off);
    float rangeCheck = smoothstep(0.35, 0.0, abs(depth - sampleDepth));
    occlusion += (sampleDepth > depth + 0.03 ? 1.0 : 0.0) * rangeCheck;
  }
  occlusion = occlusion / 32.0;
  float ao = mix(1.0, clamp(1.0 - occlusion * 1.15, 0.22, 1.0), on);
  return base * ao;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
