// インクが広がって現れる
// 種の方向からの角度(距離)にノイズを足した値がしきい値以下の所だけを描く。縁が乱れてにじむ。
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
uniform float uProgress;   // 0 = 何もない / 1 = 全部現れる
uniform float uNoiseAmp;   // にじみの乱れの大きさ(0 で円形)
uniform float uNoiseScale; // ノイズの細かさ
uniform float uWetWidth;   // 濡れた縁の幅
uniform float uTime;       // 秒。縁の光の脈打ちに使う
uniform vec3 uSeedDir;     // 種の方向(物体の座標)
uniform vec3 uInkColor;
uniform vec3 uWetColor;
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
  vec3 dir = normalize(vObjPos);
  float dist = acos(clamp(dot(dir, normalize(uSeedDir)), -1.0, 1.0)) / 3.14159265;  // 0..1
  float n = fbm(vObjPos * uNoiseScale) - 0.5;
  float field = dist + n * uNoiseAmp;
  float thr = uProgress * (1.0 + uNoiseAmp) - uNoiseAmp * 0.5;  // 0 で何もなく、1 で全部届く
  if (field > thr) discard;                        // まだインクが届いていない所
  float wet = smoothstep(thr - uWetWidth, thr, field);  // 縁に近いほど 1
  float facing = gl_FrontFacing ? 1.0 : -1.0;
  vec3 N = normalize(vNormalW) * facing;
  vec3 base = mix(uInkColor, uWetColor, wet * 0.55);
  vec3 col = shade(base, N, vPosW, vDepth, 90.0, 0.5);
  col += uWetColor * wet * (0.25 + 0.15 * sin(uTime * 2.1 + field * 20.0));
  gl_FragColor = vec4(col, 1.0);
}
