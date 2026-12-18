// 地形の高度ブレンド
// ワールド y(高さ)で砂・草・森・岩・雪の帯を塗り分ける。境界は fbm の揺らぎで波打たせ、
// 雪は斜面マスクと掛けて急な岩壁を避ける。uOn = 0 では頂上まで同じ草色(比較用)。
// Three.js の ShaderMaterial 用。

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
uniform float uSnowline;  // 雪が付き始める高さ(m)
uniform float uWobble;  // 帯の境界をノイズで揺らす量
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
  vec3 n = normalize(vNormal);
  float slope = 1.0 - n.y;
  float wob = (fbm(vWorld.xz * 0.8 + 5.0) - 0.5) * 0.55 * uWobble;
  float h = vWorld.y + wob;
  // 帯の色(線形)
  vec3 sand = vec3(0.42, 0.34, 0.20) * (0.85 + 0.3 * vnoise(vWorld.xz * 18.0));
  vec3 grass = mix(vec3(0.03, 0.11, 0.026), vec3(0.09, 0.20, 0.04), fbm(vWorld.xz * 0.6 + 7.0));
  grass *= 0.85 + 0.3 * vnoise(vWorld.xz * 15.0);
  vec3 forest = mix(vec3(0.008, 0.045, 0.018), vec3(0.03, 0.09, 0.03), vnoise(vWorld.xz * 9.0));
  forest *= 0.7 + 0.6 * vnoise(vWorld.xz * 26.0); // 樹冠のざらつき
  vec3 rockCol = rockColor(vWorld);
  vec3 snowCol = vec3(0.82, 0.86, 0.92) * (0.92 + 0.12 * vnoise(vWorld.xz * 22.0));
  // 帯の重ね合わせ
  vec3 albedo = sand;
  albedo = mix(albedo, grass, smoothstep(0.10, 0.30, h));
  albedo = mix(albedo, forest, smoothstep(0.70, 1.10, h));
  albedo = mix(albedo, rockCol, smoothstep(1.35, 1.80, h));
  float snow = smoothstep(uSnowline - 0.18, uSnowline + 0.22, h)
             * (1.0 - smoothstep(0.30, 0.62, slope));
  albedo = mix(albedo, snowCol, snow);
  // 比較用 off: 砂浜の上は全部同じ草色
  vec3 offCol = mix(sand, grass, smoothstep(0.10, 0.30, vWorld.y));
  albedo = mix(offCol, albedo, uOn);
  vec3 col = shade(albedo, n);
  // 雪のきらめき(視線で変わる粒)
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float glint = pow(hash21(floor(vWorld.xz * 60.0) + floor(viewDir.xz * 8.0)), 24.0);
  col += vec3(0.9, 0.95, 1.0) * glint * snow * uOn * 0.8;
  gl_FragColor = vec4(applyFog(col), 1.0);
}
