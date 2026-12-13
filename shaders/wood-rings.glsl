// 木目
// 中心軸からの距離の sin にノイズの揺れを足し、年輪の同心円をゆがめる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
void main() {
  vObjPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uRingFreq;   // 年輪の細かさ(距離あたりの縞の数)
uniform float uWarp;       // ゆがみの大きさ
uniform float uNoiseScale; // ゆがみノイズの細かさ
uniform float uOn;         // 比較用: 0 = 縞なし
uniform float uTime;       // 秒。縞の位相が進む
uniform vec3 uLightWood;
uniform vec3 uDarkWood;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 shade(vec3 base, vec3 N, vec3 posW, float depth, float specPow, float specAmt) {
  vec3 V = normalize(cameraPosition - posW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}
void main() {
  vec2 c = vObjPos.xz - vec2(0.07, -0.05);       // 年輪の中心を少しずらす
  float r = length(c);
  float warp = (fbm(vObjPos * uNoiseScale) - 0.5) * uWarp;
  float phase = (r + warp) * uRingFreq - uTime * 1.0472;  // 6 秒で 1 周
  float wave = 0.5 + 0.5 * sin(phase);
  float late = smoothstep(0.72, 0.95, wave);     // 細い暗い晩材
  float grain = 0.92 + 0.08 * fbm(vObjPos * vec3(6.0, 1.5, 6.0));
  vec3 wood = mix(uLightWood, uDarkWood, late) * grain;
  vec3 base = mix(uLightWood * 0.9, wood, uOn);
  vec3 N = normalize(vNormalW);
  vec3 col = shade(base, N, vPosW, vDepth, 40.0, 0.18);
  gl_FragColor = vec4(col, 1.0);
}
