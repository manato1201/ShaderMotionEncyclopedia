// 目のシェーダー
// 眼球の局所方向と視線方向(uGaze)の角度で虹彩・瞳孔・白目を描き分ける。
// 虹彩の繊維は角度方向のノイズ、角膜の反射は球面の反射で重ねる。
// uOn = 0 では平らな色の目(比較用)。Three.js の ShaderMaterial 用。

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
  vLocal = normalize(position);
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
uniform float uDilation;  // 瞳孔の開き具合の倍率
uniform float uWetness;  // 角膜の反射の強さ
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

uniform vec3 uGaze;
uniform float uPupilR;
varying vec3 vLocal;
void main() {
  vec3 d = normalize(vLocal);
  vec3 gaze = normalize(uGaze);
  float cosAng = clamp(dot(d, gaze), -1.0, 1.0);
  float ang = acos(cosAng);
  float irisAng = 0.43;
  float r = ang / irisAng; // 0=中心, 1=虹彩の縁
  // 虹彩の接線基底で角度方向の座標を作る
  vec3 tang = normalize(cross(vec3(0.0, 1.0, 0.0), gaze));
  vec3 bitan = cross(gaze, tang);
  float theta = atan(dot(d, bitan), dot(d, tang));
  // 白目: 血管の筋と目尻の薄いピンク
  float veins = pow(vnoise(vec2(theta * 9.0, r * 3.0)), 3.0) * smoothstep(1.05, 1.9, r);
  vec3 sclera = vec3(0.82, 0.80, 0.76) * (0.92 + 0.08 * vnoise(d.xy * 14.0));
  sclera = mix(sclera, vec3(0.72, 0.42, 0.38), veins * 0.5);
  sclera *= 0.88 + 0.12 * smoothstep(2.4, 1.2, r);
  // 虹彩: 放射状の繊維+色の層
  float fiber = vnoise(vec2(theta * 26.0, r * 2.2));
  float fiber2 = vnoise(vec2(theta * 60.0, r * 5.0));
  vec3 irisCol = mix(vec3(0.16, 0.07, 0.02), vec3(0.42, 0.22, 0.07), fiber);
  irisCol = mix(irisCol, vec3(0.62, 0.42, 0.16), pow(fiber2, 2.0) * 0.7);
  irisCol = mix(irisCol, vec3(0.10, 0.14, 0.10), smoothstep(0.75, 1.0, r) * 0.45);
  float limbal = smoothstep(0.90, 1.0, r);
  irisCol *= 1.0 - 0.65 * limbal;
  float collar = exp(-pow((r - 0.52) / 0.10, 2.0));
  irisCol += vec3(0.25, 0.16, 0.05) * collar;
  // 瞳孔
  float pupil = 1.0 - smoothstep(uPupilR * uDilation - 0.015, uPupilR * uDilation + 0.015, r);
  irisCol = mix(irisCol, vec3(0.008, 0.008, 0.01), pupil);
  float irisMask = 1.0 - smoothstep(0.985, 1.02, r);
  vec3 albedo = mix(sclera, irisCol, irisMask);
  vec3 n = normalize(vNormal);
  vec3 col = shade(albedo, n);
  // 角膜: ハイライト+窓の反射+フレネル
  vec3 viewDir = normalize(cameraPosition - vWorld);
  vec3 halfVec = normalize(viewDir + uLightDir);
  float spec = pow(max(dot(n, halfVec), 0.0), 240.0);
  vec3 refl = reflect(-viewDir, n);
  float window = smoothstep(0.55, 0.75, refl.y) * smoothstep(0.65, 0.35, abs(refl.x + 0.25));
  float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  col += (vec3(1.0, 0.98, 0.94) * spec * 2.4 + vec3(0.55, 0.65, 0.78) * window * 0.35
        + vec3(0.4, 0.48, 0.58) * fres * 0.30) * uWetness * uOn;
  // 比較用 off: 平らな色(繊維も反射もなし、瞳孔固定)
  vec3 flatIris = mix(vec3(0.30, 0.17, 0.07), vec3(0.01), 1.0 - smoothstep(0.15, 0.17, r));
  vec3 flatCol = shade(mix(sclera, flatIris, irisMask), n);
  col = mix(flatCol, col, uOn);
  gl_FragColor = vec4(applyFog(col), 1.0);
}
