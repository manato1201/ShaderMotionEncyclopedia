// 細分割曲面(Catmull-Clark)(GLSL)
// 立方体ケージにCatmull-Clark規則(面点・辺点・頂点更新)を1段階適用する。
// 頂点は (F+2R+(n-3)P)/n で更新され角が丸まる。
// uOn = 1 が技法側、0 が比較側(粗い制御ケージのまま)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=26
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uLevel; // @default 1  細分割の段階(補間)
uniform float uCount; // @default 26
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float morph = uOn > 0.5 ? (1.0 - abs(1.0 - 2.0 * ph)) * uLevel : 0.0;
  int idx = int(u * 25.999);
  vec3 cage = vec3(0.0, 0.0, 0.0);
  vec3 subdiv = vec3(0.0, 0.0, 0.0);
  float kind = 0.0;
  if (idx < 8) {
    float sx = (idx == 1 || idx == 3 || idx == 5 || idx == 7) ? 1.0 : -1.0;
    float sy = (idx >= 2 && idx <= 3) || idx >= 6 ? 1.0 : -1.0;
    float sz = idx >= 4 ? 1.0 : -1.0;
    cage = vec3(sx, sy, sz) * 0.95;
    subdiv = cage * 0.72;
    kind = 0.0;
  } else if (idx < 20) {
    int e = idx - 8;
    float s1 = (e == 1 || e == 3 || e == 5 || e == 7 || e == 9 || e == 11) ? 0.95 : -0.95;
    float s2 = e - (e / 4) * 4 >= 2 ? 0.95 : -0.95;
    if (e < 4) cage = vec3(0.0, s2, s1);
    else if (e < 8) cage = vec3(s2, 0.0, s1);
    else cage = vec3(s2, s1, 0.0);
    subdiv = cage * 0.86;
    kind = 0.5;
  } else {
    int f = idx - 20;
    if (f == 0) cage = vec3(0.95, 0.0, 0.0);
    if (f == 1) cage = vec3(-0.95, 0.0, 0.0);
    if (f == 2) cage = vec3(0.0, 0.95, 0.0);
    if (f == 3) cage = vec3(0.0, -0.95, 0.0);
    if (f == 4) cage = vec3(0.0, 0.0, 0.95);
    if (f == 5) cage = vec3(0.0, 0.0, -0.95);
    subdiv = cage * 0.95;
    kind = 1.0;
  }
  float rot = ph * TAU * 0.5;
  vec3 pos = mix(cage, subdiv, morph);
  vec3 center = vec3(pos.x * cos(rot) - pos.z * sin(rot), 1.15 + pos.y, pos.x * sin(rot) + pos.z * cos(rot));
  float shade = kind;
  float pscale = kind > 0.9 ? 1.5 : (kind > 0.4 ? 1.15 : 1.35);
  vec3 col = kind > 0.9 ? vec3(0.95, 0.65, 0.25) : (kind > 0.4 ? vec3(0.35, 0.75, 0.55) : vec3(0.30, 0.50, 0.90));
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
