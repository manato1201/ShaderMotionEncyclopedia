// ジュリア集合
// 額の中の円盤にジュリア集合が渦巻き、形を変え続ける。off は暗い円盤。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal・uv と行列は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uIntensity;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
vec3 applyFog(vec3 col) {
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}

void main() {
  float phase = uTime / uLoop * TAU;
  vec2 p = (vUv - 0.5) * 3.1;
  float disc = smoothstep(1.52, 1.48, length(p));
  vec2 c = vec2(-0.4, 0.6) + 0.18 * vec2(cos(phase), sin(phase));
  vec2 z = p;
  float esc = 64.0;
  for (int i = 0; i < 64; i++) {
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    if (dot(z, z) > 4.0) { esc = float(i); break; }
  }
  float m = log(esc + 1.0) / log(65.0);
  vec3 col = mix(vec3(0.01, 0.015, 0.05), uColorA, smoothstep(0.0, 0.55, m));
  col = mix(col, vec3(0.55, 0.25, 0.85), smoothstep(0.5, 0.8, m));
  col = mix(col, uColorB, smoothstep(0.8, 0.98, m));
  col *= 0.35 + 0.65 * step(esc, 63.0) + 0.8 * smoothstep(0.86, 1.0, m);
  vec3 dark = vec3(0.015, 0.018, 0.03) + vec3(0.02) * smoothstep(1.5, 0.0, length(p));
  col = mix(dark, col * uIntensity, uOn);
  col = mix(vec3(0.05, 0.045, 0.04), col, disc);
  col = applyFog(col);
  gl_FragColor = vec4(col, 1.0);
}
