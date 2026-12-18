// 調光レンズ(フォトクロミズム)(GLSL)
// 紫外線量に対してレンズの暗さが遅れて追従し、透過率 88% から 18% へ変わる考え方の最小形。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off。Three.js の ShaderMaterial 用(position・uv と行列は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
const float TAU = 6.28318530718;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}
float disc(vec2 p, vec2 c, float r) { return smoothstep(r, r * 0.85, length(p - c)); }
float rbox(vec2 p, vec2 c, vec2 s) {
  vec2 d = abs(p - c) - s;
  return smoothstep(0.01, -0.01, max(d.x, d.y));
}

void main() {
  vec2 uv = vUv;
  float t01 = fract(uTime / uLoop);
  float phase = t01 * TAU;
  float on = uOn;
  float fx = 0.0;

  float uvLevel=clamp(0.5+0.85*sin(phase),0.0,1.0);
  float dark=clamp(0.5+0.85*sin(phase-0.9),0.0,1.0)*on;
  vec3 col=mix(vec3(0.72,0.78,0.86),vec3(0.45,0.68,0.92),uvLevel);
  col+=vec3(1.0,0.85,0.5)*disc(uv,vec2(0.82,0.82),0.07)*uvLevel;
  col=mix(col,vec3(0.88,0.70,0.56),disc(uv,vec2(0.5,0.48),0.30));
  float lens=max(disc(uv,vec2(0.38,0.55),0.13),disc(uv,vec2(0.62,0.55),0.13));
  vec3 lensCol=mix(vec3(0.92,0.96,1.0),vec3(0.10,0.12,0.16),dark);
  col=mix(col,lensCol,lens*mix(0.18,0.82,dark));
  float rim=max(smoothstep(0.018,0.008,abs(length(uv-vec2(0.38,0.55))-0.13)),smoothstep(0.018,0.008,abs(length(uv-vec2(0.62,0.55))-0.13)));
  col=mix(col,vec3(0.12,0.12,0.12),rim);
  fx=on*dark;
  gl_FragColor = vec4(col, 1.0);
}
