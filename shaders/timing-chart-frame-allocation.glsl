// タイミング配分(詰まりと開き)(GLSL)
// 同じ姿勢列でもコマ配分で速度感が変わる。頂点で詰め落下で開く配分を
// 残像の間隔で示す。off は等間隔配分。
// uOn = 1 が技法側、0 が比較側(等速の上下(配分なし))。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=45
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uBounces; // @default 2  1ループの跳ね回数
uniform float uCount; // @default 45
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float ghost = floor(u * 9.0);
  float along = fract(u * 9.0);
  float bt = ph - ghost * 0.018;
  float cyc = fract(bt * uBounces);
  float yAlloc = 0.35 + 1.45 * (1.0 - pow(abs(cyc * 2.0 - 1.0), 2.2));
  float yLinear = 0.35 + 1.45 * (1.0 - abs(cyc * 2.0 - 1.0));
  float y = uOn > 0.5 ? yAlloc : yLinear;
  float x = -1.5 + ghost * 0.34 + sin(ph * TAU) * 0.35;
  vec3 center = vec3(x, y, 0.0);
  if (along > 0.85) center.y = 0.28;
  float shade = 1.0 - ghost / 10.0;
  float pscale = ghost < 0.5 ? 1.8 : 1.15;
  vec3 col = ghost < 0.5 ? vec3(0.88, 0.32, 0.26) : vec3(0.95, 0.62, 0.35);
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
