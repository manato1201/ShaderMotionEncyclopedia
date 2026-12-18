// 金属の傷
// ヘアライン仕上げの金属板に、細かい傷と深い引っかき傷が入って光を散らす。
// 傷は方向の違う 3 組の細線(行ごとのハッシュで途切れる)で描き、傷の所だけ粗さを上げて
// ハイライトをぼかし、溝の縁を明るくする。uOn = 0 では傷のないきれいな金属。
// 光の向きはデモ側で小さく揺らし、傷がきらめく。時間係数は整数周期でループが一致する。
// Three.js の ShaderMaterial 用。position・normal・uv と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uScratch;  // 傷の量 0..1
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormalW;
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

// 傷 1 組: dir 方向に伸びる細線。行ごとにハッシュで途切れと明るさが変わる
float scratchSet(vec2 uv, vec2 dir, float freq, float seed) {
  vec2 perp = vec2(-dir.y, dir.x);
  float across = dot(uv, perp) * freq;
  float along = dot(uv, dir);
  float row = floor(across);
  float f = fract(across);
  float rnd = hash21(vec2(row, seed));
  float present = step(1.0 - uScratch * 0.85, rnd);          // 傷のある行だけ
  float line = smoothstep(0.10, 0.02, abs(f - 0.5));         // 細い溝
  float breaks = smoothstep(0.35, 0.65, vnoise(vec2(along * 7.0, row * 0.37 + seed)));
  return line * present * breaks * (0.4 + 0.6 * fract(rnd * 7.31));
}
void main() {
  vec2 uv = vUv * vec2(2.2, 1.5);
  // ヘアライン: 横方向の細かい筋
  float hair = vnoise(vec2(uv.x * 6.0, uv.y * 260.0));
  // 傷 3 組(浅い横傷・斜めの深い傷・縦の擦れ)
  float s1 = scratchSet(uv, normalize(vec2(1.0, 0.06)), 90.0, 3.1);
  float s2 = scratchSet(uv, normalize(vec2(0.72, -0.69)), 46.0, 7.7) * 1.4;
  float s3 = scratchSet(uv, normalize(vec2(0.10, 1.0)), 70.0, 12.3) * 0.8;
  float scratch = clamp((s1 + s2 + s3), 0.0, 1.5) * uOn;
  // 照明: 傷の所は法線を乱してハイライトをぼかす
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);
  float rough = mix(0.16, 0.55, clamp(scratch, 0.0, 1.0)) + hair * 0.05;
  float specPow = mix(220.0, 26.0, rough);
  float spec = pow(max(dot(N, H), 0.0), specPow);
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 metal = vec3(0.20, 0.22, 0.26);
  vec3 env = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = metal * (0.22 + 0.5 * max(dot(N, L), 0.0)) * (0.85 + 0.3 * hair);
  col += env * fres * 0.7;
  col += uLightColor * spec * (0.35 + 0.65 * fres);
  // 傷の溝は暗く、縁は地金が光る
  col *= 1.0 - clamp(scratch, 0.0, 1.0) * 0.55;
  col += vec3(0.75, 0.78, 0.82) * scratch * spec * 2.2;
  col += vec3(0.30) * scratch * 0.22;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
