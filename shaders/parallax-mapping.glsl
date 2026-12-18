// パララックスマッピング
// レンガ壁の前をカメラが横に移動し、目地の奥行きが見える。off は平らな柄。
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

// レンガの高さ: 面 1、目地 0、縁でなだらかに落ちる
float brickHeight(vec2 uv, out vec2 id) {
  vec2 g = uv * vec2(6.0, 4.0);
  float row = floor(g.y);
  g.x += mod(row, 2.0) * 0.5;
  id = vec2(floor(g.x), row);
  vec2 f = fract(g);
  vec2 d = min(f, 1.0 - f);
  float edge = min(d.x * 1.4, d.y * 2.2);
  return smoothstep(0.0, 0.14, edge);
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec2 id0;
  float h0 = brickHeight(vUv, id0);
  // 視線の接線成分に比例して参照位置をずらす(2 回反復)
  vec2 offset = (V.xy / max(V.z, 0.35)) * 0.06 * uOn * uIntensity;
  vec2 uv1 = vUv - offset * (1.0 - h0);
  vec2 id1;
  float h1 = brickHeight(uv1, id1);
  vec2 uv2 = vUv - offset * (1.0 - h1);
  vec2 id;
  float h = brickHeight(uv2, id);
  float vary = hash21(id * 7.31);
  vec3 brick = uColorA * (0.72 + 0.5 * vary);
  brick *= 0.9 + 0.2 * noise(uv2 * 90.0);
  vec3 mortar = uColorB * 0.55;
  vec3 col = mix(mortar, brick, smoothstep(0.08, 0.55, h));
  // 目地の影と面の明るさで深さを強調
  vec3 L = normalize(uLightDir);
  col *= 0.45 + 0.75 * h * (0.5 + 0.5 * L.x + 0.5);
  col *= 0.97 + 0.03 * sin(phase * 2.0);
  col = applyFog(col);
  gl_FragColor = vec4(col, 1.0);
}
