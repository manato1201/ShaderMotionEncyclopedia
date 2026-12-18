// 車の塗装フレーク
// 色の層+金属片フレーク(向きの違う小さな鏡)+クリアコート(鋭い反射と環境の帯)。
// フレークは 3D セルのハッシュで法線を散らし、ハーフベクトルに合ったセルだけ光らせる。
// uOn = 0 ではつや消しの単色(比較用)。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
varying vec3 vLocal;
void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vLocal = position;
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
uniform float uFlake;  // 金属片のきらめきの強さ
uniform float uClearcoat;  // クリアコート反射の強さ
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

varying vec3 vLocal;
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorld);
  vec3 halfVec = normalize(viewDir + uLightDir);
  // 色の層: 深い青緑。見る角度で少し色が移る
  float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  vec3 base = mix(vec3(0.008, 0.075, 0.10), vec3(0.02, 0.16, 0.20), fres);
  vec3 col = shade(base, n);
  // フレーク: セルごとに法線を散らした小さな鏡
  vec3 cell = floor(vLocal * 165.0);
  float rnd = hash31(cell);
  vec3 flakeN = normalize(n + (vec3(hash31(cell + 1.7), hash31(cell + 4.3), hash31(cell + 8.9)) - 0.5) * 1.15);
  float glint = pow(max(dot(flakeN, halfVec), 0.0), 90.0) * step(0.72, rnd);
  col += vec3(0.85, 0.95, 1.0) * glint * uFlake * 1.9 * uOn;
  col += base * 2.2 * pow(rnd, 6.0) * uFlake * 0.35 * uOn;
  // クリアコート: 鋭いハイライト+環境の帯+フレネル
  float spec = pow(max(dot(n, halfVec), 0.0), 220.0);
  vec3 refl = reflect(-viewDir, n);
  float band = smoothstep(0.25, 0.55, refl.y) * (1.0 - smoothstep(0.72, 0.95, refl.y));
  float band2 = smoothstep(0.05, 0.2, refl.y) * (1.0 - smoothstep(0.3, 0.45, refl.y)) * 0.5;
  col += (vec3(1.0) * spec * 2.2 + vec3(0.75, 0.85, 0.95) * (band + band2) * 0.38
        + vec3(0.5, 0.62, 0.75) * fres * 0.45) * uClearcoat * uOn;
  // 比較用 off: つや消しの単色
  vec3 flatCol = shade(vec3(0.02, 0.11, 0.14), n);
  col = mix(flatCol, col, uOn);
  gl_FragColor = vec4(applyFog(col), 1.0);
}
