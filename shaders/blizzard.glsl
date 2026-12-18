// 吹雪
// 雪原の小屋と松の前を、横風に流される雪と白い霞が横切る。off は穏やかな雪。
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
  // 冬の空と遠い山並み
  vec3 col = mix(vec3(0.62, 0.70, 0.80), vec3(0.30, 0.40, 0.55), uv.y);
  float ridge = 0.34 + 0.10 * fbm(vec2(uv.x * 5.0, 3.7));
  float mtn = smoothstep(ridge, ridge - 0.01, uv.y);
  col = mix(col, vec3(0.45, 0.55, 0.68), mtn * 0.8);
  float ground = smoothstep(0.30, 0.28, uv.y);
  col = mix(col, vec3(0.88, 0.92, 0.97), ground);
  // 横に流れる霞の筋(時間係数は整数周期)
  float streak = fbm(vec2(uv.x * 2.0 + uv.y * 6.0, uv.y * 14.0) + vec2(sin(phase) * 0.6, cos(phase) * 0.2));
  float bands = 0.5 + 0.5 * sin((uv.x * 7.0 + uv.y * 3.0) * TAU - phase * 3.0 + streak * 4.0);
  float whiteout = uOn * (0.35 + 0.45 * streak) * (0.55 + 0.45 * bands);
  col = mix(col, vec3(0.96, 0.98, 1.0), clamp(whiteout, 0.0, 0.92) * uIntensity);
  // 近い雪片の筋: 格子ごとに斜めに走る短い線
  vec2 g = uv * vec2(46.0, 26.0);
  vec2 cell = floor(g);
  float rnd = hash21(cell);
  vec2 f = fract(g) - 0.5;
  float slide = fract(rnd + uTime / uLoop * 3.0);
  float d = abs(f.y - (f.x * -0.45) + (slide - 0.5) * 0.8);
  float flake = smoothstep(0.06, 0.0, d) * step(0.55, rnd) * (0.25 + 0.75 * uOn);
  col += vec3(1.0) * flake * 0.55;
  col = applyFog(col);
  gl_FragColor = vec4(col, 1.0);
}
