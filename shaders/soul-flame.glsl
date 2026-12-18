// 魂の炎
// 台座の上に青い魂の炎が浮かび、火の粉が昇る。off はろうそくの小さな橙の炎。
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
  vec2 uv = vUv;
  float size = mix(0.42, 1.0, uOn);
  float y = uv.y / size;
  // 上ほど大きく揺れる中心線
  float sway = (sin(phase * 2.0 + y * 4.5) * 0.045 + sin(phase * 3.0 + y * 7.0) * 0.02) * y;
  float x = (uv.x - 0.5) - sway;
  float wob = fbm(vec2(uv.x * 4.0, uv.y * 4.0 - sin(phase) * 0.8));
  float width = 0.30 * pow(max(1.0 - y, 0.0), 0.65) * (0.85 + 0.3 * wob) + 0.015;
  float d = abs(x) / width;
  float body = smoothstep(1.0, 0.25, d) * smoothstep(0.0, 0.10, y) * smoothstep(1.05, 0.72, y);
  float core = smoothstep(0.55, 0.0, d) * smoothstep(0.02, 0.22, y) * smoothstep(0.78, 0.35, y);
  float flicker = 0.88 + 0.12 * sin(phase * 4.0) + 0.06 * sin(phase * 7.0);
  vec3 outer = mix(vec3(1.0, 0.42, 0.08), uColorB, uOn);
  vec3 inner = mix(vec3(1.0, 0.85, 0.45), uColorA, uOn);
  vec3 col = (outer * body * 1.5 + inner * core * 2.2) * flicker * uIntensity;
  float alpha = clamp(body * 0.9 + core * 0.6, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
