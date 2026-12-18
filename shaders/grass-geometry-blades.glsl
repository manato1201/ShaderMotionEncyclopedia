// ジオメトリ草(葉の板)
// 葉 1 枚を細い板のインスタンスで描き、頂点で高さの 2 乗に比例して曲げる。
// 突風の位相は位置で進める。uOn = 0 では葉が消え、地面の絵だけになる(比較用)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uBend;
uniform float uHeight;
attribute float aRand;
varying float vY;
varying float vRand;
varying float vGust;
void main() {
  vUv = uv;
  vec4 root4 = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vY = position.y;
  vRand = aRand;
  float phase = uTime / uLoop * 6.28318530718;
  float gust = 0.5 + 0.5 * sin(dot(root4.xz, vec2(0.92, -0.39)) * 2.1 - phase * 2.0 + aRand * 1.8);
  vGust = gust;
  vec3 local = position;
  local.y *= uHeight * uOn;
  float bend = uBend * (0.22 + 0.78 * gust) * position.y * position.y * 0.30;
  local.x += bend;
  local.y -= bend * bend * 0.55;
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
uniform float uBend;  // 風で曲げる強さ
uniform float uHeight;  // 葉の高さの倍率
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

varying float vY;
varying float vRand;
varying float vGust;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 rootCol = vec3(0.025, 0.085, 0.025);
  vec3 tipCol = mix(vec3(0.10, 0.27, 0.05), vec3(0.20, 0.33, 0.07), vRand);
  vec3 albedo = mix(rootCol, tipCol, pow(vY, 1.25));
  albedo *= 0.85 + 0.3 * vRand;
  albedo *= 1.0 + 0.13 * vGust * vY;
  vec3 col = shade(albedo, vec3(n.x * 0.35, 0.92, n.z * 0.35));
  // 先の透過感(逆光で少し光る)
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float back = pow(max(dot(viewDir, -uLightDir), 0.0), 3.0);
  col += vec3(0.30, 0.55, 0.10) * back * vY * 0.35;
  gl_FragColor = vec4(applyFog(col), 1.0);
}
