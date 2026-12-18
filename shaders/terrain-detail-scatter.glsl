// 地形ディテールの自動配置(PCG)― 地面側
// 湿り気・斜面・道のマスクを地面の色にも使い、配置ルールと絵を一致させる。
// 配置そのものは three.ts のルール関数が行う。uOn = 0 では地面も一様な緑(比較用)。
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
uniform float uMoisture;  // 湿り気マスクの強さ
uniform float uPathWidth;  // 道の半分の幅(m)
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

float pathZ(float x) { return sin(x * 0.55) * 1.15; }
void main() {
  vec3 n = normalize(vNormal);
  float slope = 1.0 - n.y;
  float moist = smoothstep(0.38, 0.68, fbm(vWorld.xz * 0.42 + 13.0)) * uMoisture;
  vec3 dry = mix(vec3(0.10, 0.16, 0.04), vec3(0.20, 0.20, 0.06), fbm(vWorld.xz * 0.7 + 4.0));
  vec3 lush = mix(vec3(0.025, 0.11, 0.03), vec3(0.06, 0.19, 0.045), fbm(vWorld.xz * 1.1 + 9.0));
  vec3 albedo = mix(dry, lush, moist);
  albedo *= 0.85 + 0.3 * vnoise(vWorld.xz * 16.0);
  // 急な所は岩肌が覗く
  albedo = mix(albedo, vec3(0.16, 0.14, 0.12), smoothstep(0.30, 0.5, slope) * 0.8);
  // 道: 土の色+小石の粒、縁は草が被る
  float pd = abs(vWorld.z - pathZ(vWorld.x));
  float path = (1.0 - smoothstep(uPathWidth - 0.12, uPathWidth + 0.10, pd)) * uOn;
  vec3 dirt = vec3(0.26, 0.19, 0.11) * (0.8 + 0.4 * hash21(floor(vWorld.xz * 30.0)));
  dirt *= 0.85 + 0.3 * vnoise(vWorld.xz * 7.0);
  albedo = mix(albedo, dirt, path);
  // 比較用 off: 湿り気も道もない一様な緑
  vec3 offCol = mix(vec3(0.05, 0.14, 0.035), vec3(0.09, 0.19, 0.045), fbm(vWorld.xz * 0.8));
  albedo = mix(offCol, albedo, uOn);
  vec3 col = shade(albedo, n);
  gl_FragColor = vec4(applyFog(col), 1.0);
}
