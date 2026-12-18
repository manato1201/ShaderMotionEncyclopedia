// 着地の衝撃吸収(GLSL)
// 高さ1.56の台から落ち、膝を最大118°まで曲げて沈み込む吸収と、脚を伸ばした硬い着地を比べる。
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
  vec2 p = (uv - vec2(0.52, 0.14)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.16, 0.20, 0.28), vec3(0.36, 0.44, 0.56), uv.y);
  float platform = sdBox2(p - vec2(-0.55, 0.62), vec2(0.34, 0.62));
  vec3 col = mix(bg, vec3(0.55, 0.45, 0.32), smoothstep(0.006, -0.006, platform));
  float u = fract(ph * 2.0);
  float footY; float crouch;
  if (u < 0.38) {
    float k = u / 0.38;
    footY = mix(1.24, 0.0, k * k);
    crouch = 0.0;
  } else if (u < 0.72) {
    float k = (u - 0.38) / 0.34;
    footY = 0.0;
    float absorb = sin(k * 3.14159);
    crouch = mix(absorb * 0.12, absorb, on);
  } else {
    float k = (u - 0.72) / 0.28;
    footY = mix(0.0, 1.24, k) + sin(k * 3.14159) * 0.35;
    crouch = (1.0 - k) * 0.3 * on;
  }
  float kneeDeg = crouch * 118.0;
  vec2 foot = vec2(0.05, footY);
  vec2 hip = foot + vec2(-crouch * 0.22, 0.78 - crouch * 0.34);
  vec2 knee = (hip + foot) * 0.5 + vec2(0.08 + crouch * 0.30, 0.0);
  float legs = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.055;
  vec2 shoulder = hip + vec2(crouch * 0.18, 0.44);
  float torso = sdSeg(p, hip, shoulder) - 0.105;
  float arms = sdSeg(p, shoulder, shoulder + vec2(0.30, -0.10 + crouch * 0.25)) - 0.045;
  col = mix(col, vec3(0.20, 0.24, 0.34), smoothstep(0.008, -0.008, legs));
  col = mix(col, vec3(0.85, 0.45, 0.25), smoothstep(0.008, -0.008, min(torso, arms)));
  col = mix(col, vec3(0.92, 0.72, 0.55), smoothstep(0.006, -0.006, length(p - (shoulder + vec2(0.03, 0.20))) - 0.11));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
