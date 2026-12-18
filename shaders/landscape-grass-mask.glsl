// 草原の草マスク ― 葉のインスタンス側
// 各葉は属性 aMask(湿り気×緩斜面×道でない、0..1)を持ち、しきい値で高さと色が決まる。
// uOn = 0 ではマスクを無視して一様に生える(比較用)。地面側も同じマスクで色を付ける。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uMaskThr;
uniform float uWind;
attribute float aMask;
attribute float aRand;
varying float vMask;
varying float vY;
varying float vRand;
varying float vGust;
void main() {
  vUv = uv;
  vec4 root4 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float density = smoothstep(uMaskThr - 0.22, uMaskThr + 0.18, aMask);
  float grow = mix(1.0, density, uOn);
  vMask = mix(0.55, aMask, uOn);
  vY = position.y;
  vRand = aRand;
  float phase = uTime / uLoop * 6.28318530718;
  float gust = 0.5 + 0.5 * sin(dot(root4.xz, vec2(0.94, -0.34)) * 1.9 - phase * 2.0 + aRand * 2.4);
  vGust = gust;
  vec3 local = position;
  local.y *= grow;
  float bend = uWind * (0.25 + 0.75 * gust) * position.y * position.y * 0.16;
  local.x += bend;
  local.y -= bend * bend * 0.6;
  vec4 inst = instanceMatrix * vec4(local, 1.0);
  vec3 pos = inst.xyz;
  vec3 nrm = normalize(mat3(instanceMatrix) * normal);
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
uniform float uMaskThr;  // 草が生えるマスクのしきい値
uniform float uWind;  // 風の揺れの強さ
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

varying float vMask;
varying float vY;
varying float vRand;
varying float vGust;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  // 根元は暗く、先は明るい。湿地は濃緑、乾地は黄緑
  vec3 rootCol = mix(vec3(0.10, 0.12, 0.03), vec3(0.02, 0.07, 0.02), vMask);
  vec3 tipCol = mix(vec3(0.34, 0.36, 0.10), vec3(0.10, 0.34, 0.07), vMask);
  vec3 albedo = mix(rootCol, tipCol, vY);
  albedo *= 0.85 + 0.3 * vRand;
  albedo *= 1.0 + 0.10 * vGust * vY; // 突風が通る所が少し光る
  vec3 col = shade(albedo, vec3(n.x * 0.4, 0.9, n.z * 0.4));
  gl_FragColor = vec4(applyFog(col), 1.0);
}
