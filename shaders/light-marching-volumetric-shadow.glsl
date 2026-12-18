// 雲塊の影(体積影)(GLSL)
// 雲の密度場を光の向きへ8段刻んで光学的厚さτを積分し、透過率exp(-τ)で雲の奥と底を暗くする。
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
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
float cloudDensity(vec2 q) {
  float d = fbm2(q * 2.6 + vec2(1.7, 0.4));
  float shape = smoothstep(0.62, 0.30, length((q - vec2(0.5, 0.58)) * vec2(1.25, 1.7)));
  return clamp((d - 0.38) * 2.4, 0.0, 1.0) * shape;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec3 sky = mix(vec3(0.45, 0.62, 0.82), vec3(0.78, 0.86, 0.95), uv.y);
  vec2 drift = vec2(sin(ph * TAU) * 0.015, 0.0);
  float density = cloudDensity(uv + drift);
  if (density < 0.01) return sky;
  vec2 sunDir = normalize(vec2(0.75, 0.55));
  float tau = 0.0;
  for (int i = 1; i <= 8; i++) {
    tau += cloudDensity(uv + drift + sunDir * float(i) * 0.045) * 0.42;
  }
  float transmittance = mix(1.0, exp(-tau), on);
  vec3 cloudCol = mix(vec3(0.42, 0.46, 0.54), vec3(1.02, 1.0, 0.97), transmittance);
  return mix(sky, cloudCol, clamp(density * 1.6, 0.0, 1.0));
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
