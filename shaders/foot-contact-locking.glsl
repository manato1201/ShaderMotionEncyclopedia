// 接地固定(フットロック)(GLSL)
// 接地中の足をベルト速度0.73m/s・歩幅0.85mで後退させ、滑る場合と比べる。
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
  vec2 p = (uv - vec2(0.5, 0.28)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.14, 0.17, 0.22), vec3(0.30, 0.36, 0.44), uv.y);
  float belt = smoothstep(0.02, 0.0, abs(p.y + 0.10) - 0.05);
  float stripe = smoothstep(0.45, 0.5, abs(fract((p.x + ph * 0.73 * 4.0) / 0.425) - 0.5));
  vec3 col = mix(bg, vec3(0.20, 0.21, 0.24) + stripe * 0.25, belt);
  float cyc = fract(ph * 2.0);
  float footX; float footY;
  if (cyc < 0.58) {
    float k = cyc / 0.58;
    float locked = mix(0.425, -0.425, k);
    float sliding = mix(0.425, -0.425, k * k * 0.55 + k * 0.2);
    footX = mix(sliding, locked, on); footY = -0.05;
  } else {
    float k = (cyc - 0.58) / 0.42;
    float fromX = mix(mix(0.425, -0.425, 0.75), -0.425, on);
    footX = mix(fromX, 0.425, k * k * (3.0 - 2.0 * k));
    footY = -0.05 + sin(k * 3.14159) * 0.24;
  }
  vec2 hip = vec2(0.0, 0.62);
  vec2 foot = vec2(footX, footY);
  vec2 knee = (hip + foot) * 0.5 + vec2(0.10, 0.02);
  float leg = min(sdSeg(p, hip, knee), sdSeg(p, knee, foot)) - 0.045;
  col = mix(col, vec3(0.20, 0.23, 0.32), smoothstep(0.008, -0.008, leg));
  float shoe = sdBox2(p - foot - vec2(0.05, -0.01), vec2(0.11, 0.035)) - 0.02;
  col = mix(col, vec3(0.92, 0.90, 0.85), smoothstep(0.006, -0.006, shoe));
  float torso = sdSeg(p, hip, hip + vec2(0.03, 0.42)) - 0.11;
  col = mix(col, vec3(0.24, 0.48, 0.54), smoothstep(0.008, -0.008, torso));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
