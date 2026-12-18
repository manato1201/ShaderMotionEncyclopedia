// ワープ歪曲
// リングの向こうの星空が渦を巻いて吸い込まれる。off は歪んでいない星空。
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

float starLayer(vec2 uv, float scale, float phase, float seed) {
  vec2 g = uv * scale;
  vec2 cell = floor(g);
  float rnd = hash21(cell + seed);
  vec2 f = fract(g) - 0.5;
  vec2 offs = (vec2(hash21(cell + seed + 17.0), hash21(cell + seed + 43.0)) - 0.5) * 0.7;
  float d = length(f - offs);
  float core = smoothstep(0.10, 0.0, d);
  float tw = 0.7 + 0.3 * sin(phase * 3.0 + rnd * TAU);
  return core * step(0.82, rnd) * tw;
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec2 p = (vUv - 0.5) * vec2(1.78, 1.0);
  float r = length(p);
  float ang = atan(p.y, p.x);
  // 中心ほど強い回転と吸い込み(位相は整数周期で戻る)
  float swirl = uOn * 2.6 * exp(-r * 2.4) * (0.65 + 0.35 * sin(phase));
  float a2 = ang + swirl;
  float r2 = r * mix(1.0, 0.72 + 0.28 * smoothstep(0.0, 0.9, r), uOn);
  vec2 q = vec2(cos(a2), sin(a2)) * r2;
  vec2 uv2 = q / vec2(1.78, 1.0) + 0.5;
  vec3 col = mix(vec3(0.008, 0.010, 0.030), vec3(0.05, 0.03, 0.12), smoothstep(0.9, 0.0, r));
  col += uColorB * starLayer(uv2, 60.0, phase, 3.0) * 0.9;
  col += vec3(1.0) * starLayer(uv2, 34.0, phase, 9.0) * 0.8;
  col += uColorA * starLayer(uv2, 90.0, phase, 21.0) * 0.6;
  // 中心へ流れる放射状の筋
  float streak = pow(0.5 + 0.5 * sin(ang * 18.0 - phase * 2.0 + r * 9.0), 6.0);
  col += mix(uColorA, uColorB, r) * streak * exp(-r * 2.2) * uOn * uIntensity * 0.8;
  col += uColorB * exp(-r * 7.0) * (0.35 + 0.65 * uOn) * uIntensity;
  col = applyFog(col);
  gl_FragColor = vec4(col, 1.0);
}
