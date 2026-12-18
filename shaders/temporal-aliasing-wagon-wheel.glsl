// 車輪の逆回転(時間的エイリアシング)(GLSL)
// 回転角を24fpsのフレーム時刻で標本化する。スポーク間隔に近い進みでは
// 見かけの回転が止まる・逆転する。off は連続時間の角度。
// uOn = 1 が技法側、0 が比較側(実際の回転方向そのまま)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=64
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uFps; // @default 24  標本化フレームレート
uniform float uSpokes; // @default 8  スポーク本数
uniform float uCount; // @default 64
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float tSec = ph * 10.0;
  float speed = 0.4 + tSec * 0.85;
  float angleCont = 0.4 * tSec + 0.425 * tSec * tSec;
  float frame = floor(tSec * uFps);
  float tFrame = frame / uFps;
  float angleSampled = 0.4 * tFrame + 0.425 * tFrame * tFrame;
  float wheelAng = uOn > 0.5 ? angleSampled : angleCont;
  float spoke = floor(u * uSpokes);
  float along = fract(u * uSpokes);
  float ang = wheelAng + spoke / uSpokes * TAU;
  float radius = mix(0.12, 1.05, along);
  vec3 center = vec3(cos(ang) * radius, 1.15 + sin(ang) * radius, 0.0);
  if (u > 0.97) center = vec3(0.0, 1.15, 0.0);
  float shade = along;
  float pscale = u > 0.97 ? 1.8 : 0.95;
  vec3 col = spoke < 0.5 ? vec3(0.92, 0.45, 0.20) : vec3(0.45, 0.36, 0.28);
  vCol = col;
  vShade = shade;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * pscale * 1.35, 1.0);
}

//== fragment ==
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  gl_FragColor = vec4(vCol * (0.35 + 0.75 * ndl) * (0.55 + 0.45 * vShade), 1.0);
}
