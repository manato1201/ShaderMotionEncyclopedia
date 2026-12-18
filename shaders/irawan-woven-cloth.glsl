// 織物の光沢(糸方向に伸びるハイライト)(GLSL)
// 経糸・緯糸の織り目で法線を揺らし、糸方向に伸びる異方性ハイライトを二つのローブで作る。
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
  vec2 p = uv * vec2(6.0, 4.0);
  float warp = sin(p.x * 3.14159);
  float weft = sin(p.y * 3.14159);
  float weave = warp * weft;
  float drape = sin(uv.x * 9.0 + sin(ph * TAU) * 0.6) * 0.5 + 0.5;
  vec3 base = mix(vec3(0.36, 0.16, 0.30), vec3(0.62, 0.30, 0.48), drape);
  base *= 0.82 + 0.18 * weave;
  vec2 lightPos = vec2(0.5 + 0.28 * sin(ph * TAU), 0.62);
  vec2 d = (uv - lightPos) * vec2(1.6, 1.0);
  float iso = exp(-dot(d, d) * 14.0);
  float lobeWarp = exp(-(d.x * d.x * 60.0 + d.y * d.y * 4.0));
  float lobeWeft = exp(-(d.x * d.x * 4.0 + d.y * d.y * 60.0));
  float aniso = (lobeWarp * smoothstep(0.0, 0.6, warp) + lobeWeft * smoothstep(0.0, 0.6, weft)) * 0.8;
  float spec = mix(iso * 0.55, aniso, on);
  return base + vec3(1.0, 0.92, 0.85) * spec;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
