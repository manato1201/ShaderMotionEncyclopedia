// 地形の斜面ブレンド
// 法線から斜面の急さ slope = 1 - normal.y を測り、緩い所は草、急な所は岩肌に塗り分ける。
// 境界は fbm ノイズでしきい値を揺らして崩し、真ん中にスクリー(崩れた土砂)の帯を挟む。
// uOn = 0 では岩マスクが消え、崖まで草になる(比較用)。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uSlope;  // 岩になる斜面のしきい値(1-normal.y)
uniform float uBreakup;  // 境界をノイズで崩す量
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

// 岩肌: 3D のノイズで地層・割れ目・粒を作る(急斜面でも引き伸ばされない)
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vnoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
                 mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
                 mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
vec3 rockColor(vec3 p) {
  float warp = vnoise3(p * 1.7) * 2.0 + vnoise3(p * 4.1);
  float strata = vnoise3(vec3(p.x * 0.6, p.y * 7.0 + warp * 1.3, p.z * 0.6));
  vec3 col = mix(vec3(0.07, 0.062, 0.056), vec3(0.26, 0.225, 0.185), smoothstep(0.2, 0.8, strata));
  float crack = 1.0 - smoothstep(0.015, 0.07, abs(vnoise3(p * vec3(5.0, 3.0, 5.0) + warp) - 0.5));
  col *= 1.0 - 0.28 * crack * smoothstep(0.4, 0.75, vnoise3(p * 2.3));
  return col * (0.7 + 0.6 * vnoise3(p * 17.0));
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 n = normalize(vNormal);
  float slope = 1.0 - n.y;
  float breakup = (fbm(vWorld.xz * 1.6) - 0.5) * 0.38 * uBreakup;
  float rock = smoothstep(uSlope - 0.10, uSlope + 0.12, slope + breakup) * uOn;
  // 草: まだらな緑+乾いた斑点+細かい粒。風のさざめきを薄く重ねる
  float patchN = fbm(vWorld.xz * 0.55 + 7.0);
  vec3 grass = mix(vec3(0.028, 0.105, 0.024), vec3(0.085, 0.19, 0.038), patchN);
  grass = mix(grass, vec3(0.30, 0.24, 0.07),
              smoothstep(0.62, 0.82, fbm(vWorld.xz * 0.35 + 21.0)) * 0.55);
  grass *= 0.82 + 0.36 * vnoise(vWorld.xz * 14.0);
  grass *= 1.0 + 0.045 * sin(phase * 2.0 + fbm(vWorld.xz * 2.0) * 9.0);
  // 岩: 地層の縞+粒+苔の斑点
  vec3 rockCol = rockColor(vWorld);
  rockCol = mix(rockCol, vec3(0.05, 0.11, 0.035),
                smoothstep(0.62, 0.85, vnoise(vWorld.xz * 4.5 + 3.0)) * 0.35);
  vec3 albedo = mix(grass, rockCol, rock);
  float scree = rock * (1.0 - rock) * 4.0;
  albedo = mix(albedo, vec3(0.27, 0.23, 0.18), scree * 0.38);
  vec3 col = shade(albedo, n);
  col *= 1.0 - 0.22 * slope * rock; // 崖のくぼみを少し落とす
  gl_FragColor = vec4(applyFog(col), 1.0);
}
