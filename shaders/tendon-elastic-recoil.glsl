// 腱の反跳ジャンプ(GLSL)
// 深く沈み込んで腱に力を蓄え短い接地から高く跳ねる動きと、浅い沈み込みで低く跳ぶ動きを比べる。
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - vec2(0.46, 0.16)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.18, 0.22, 0.30), vec3(0.38, 0.46, 0.58), uv.y);
  vec3 col = mix(bg, vec3(0.45, 0.42, 0.38), smoothstep(0.01, -0.01, p.y));
  float pole = smoothstep(0.008, 0.0, abs(p.x + 0.55) - 0.008);
  float ticks = smoothstep(0.04, 0.0, abs(fract(p.y * 5.0) - 0.5) - 0.44) * smoothstep(0.10, 0.06, abs(p.x + 0.50));
  col = mix(col, vec3(0.85, 0.82, 0.75), max(pole, ticks));
  float u = fract(ph * 2.0);
  float crouchDepth = mix(0.10, 0.34, on);
  float jumpH = mix(0.16, 0.52, on);
  float hipY; float crouch;
  if (u < 0.35) {
    float k = u / 0.35;
    crouch = sin(k * 3.14159 * 0.5);
    hipY = 0.62 - crouchDepth * crouch;
  } else if (u < 0.50) {
    float k = (u - 0.35) / 0.15;
    crouch = 1.0 - k;
    hipY = 0.62 - crouchDepth + (crouchDepth + jumpH) * k * k;
  } else if (u < 0.85) {
    float k = (u - 0.50) / 0.35;
    crouch = 0.0;
    hipY = 0.62 + jumpH * (1.0 - pow(2.0 * k - 1.0, 2.0));
  } else {
    float k = (u - 0.85) / 0.15;
    crouch = k * 0.6;
    hipY = 0.62 - crouchDepth * crouch * 0.5;
  }
  vec2 hip = vec2(0.0, hipY);
  vec2 foot = vec2(0.02, max(hipY - 0.62, 0.0));
  vec2 knee = (hip + foot) * 0.5 + vec2(0.06 + crouch * 0.22, 0.0);
  float legs = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.05;
  vec2 shoulder = hip + vec2(crouch * 0.10, 0.40);
  float torso = sdSeg(p, hip, shoulder) - 0.10;
  float arms = sdSeg(p, shoulder, shoulder + vec2(0.26, mix(-0.25, 0.30, clamp((hipY - 0.5), 0.0, 1.0)))) - 0.042;
  col = mix(col, vec3(0.22, 0.28, 0.42), smoothstep(0.008, -0.008, legs));
  col = mix(col, vec3(0.88, 0.50, 0.25), smoothstep(0.008, -0.008, min(torso, arms)));
  col = mix(col, vec3(0.92, 0.72, 0.55), smoothstep(0.006, -0.006, length(p - (shoulder + vec2(0.02, 0.18))) - 0.105));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
