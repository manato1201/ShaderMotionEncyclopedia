// 接触影(スクリーンスペース・コンタクトシャドウ)(GLSL)
// 接点から短い距離(range0.35m)だけ辿る接触影を、ボールと木箱の接地部へ解析的に置く近似。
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
  vec2 p = (uv - vec2(0.5, 0.30)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.55, 0.60, 0.66), vec3(0.78, 0.82, 0.86), uv.y);
  float ground = smoothstep(0.01, -0.01, p.y + 0.02);
  vec3 col = mix(bg, vec3(0.72, 0.68, 0.60), ground);
  float bounce = abs(sin(ph * TAU * 2.0));
  vec2 ball = vec2(-0.34, 0.16 + bounce * 0.42);
  float contactBall = exp(-pow((p.x - ball.x + 0.06) / (0.16 + bounce * 0.14), 2.0)) * smoothstep(0.10, 0.0, abs(p.y + 0.02));
  float contactCrate = exp(-pow((p.x - 0.38) / 0.30, 2.0)) * smoothstep(0.08, 0.0, abs(p.y + 0.02));
  float contact = max(contactBall * (1.0 - bounce * 0.55), contactCrate);
  col *= 1.0 - contact * 0.55 * on;
  float crate = sdBox2(p - vec2(0.38, 0.20), vec2(0.24, 0.20)) - 0.02;
  col = mix(col, vec3(0.62, 0.45, 0.28), smoothstep(0.008, -0.008, crate));
  col = mix(col, vec3(0.85, 0.35, 0.28), smoothstep(0.008, -0.008, length(p - ball) - 0.16));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
