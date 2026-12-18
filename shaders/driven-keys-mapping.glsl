// 連動リグ(ドリブンキー)(GLSL)
// ドライバ1つの値に対応カーブ(区分線形)で各関節の角度を決める。
// 関節ごとに比率が違い、握る量で全指が連動する。
// uOn = 1 が技法側、0 が比較側(関節を一つずつ手で動かす)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=60
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uDriver; // @default 1  ドライバの倍率
uniform float uCount; // @default 60
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float driver = (0.5 + 0.5 * sin(ph * TAU - 1.5707963)) * uDriver;
  float finger = floor(u * 5.0);
  float along = fract(u * 5.0);
  float ratio = finger < 0.5 ? 0.55 : (finger < 1.5 ? 1.0 : (finger < 2.5 ? 0.92 : (finger < 3.5 ? 0.82 : 0.68)));
  float isActive = uOn > 0.5 ? 1.0 : (finger > 0.5 && finger < 1.5 ? 1.0 : 0.0);
  float d = driver * isActive;
  float curve = d < 0.5 ? d * 1.5 : 0.75 + (d - 0.5) * 0.5;
  float baseX = -0.72 + finger * 0.36;
  float baseY = 0.55 + (finger == 2.0 ? 0.14 : (finger == 0.0 ? -0.28 : 0.0));
  vec2 pos = vec2(baseX, baseY);
  float ang = 1.5707963;
  float segLen = 0.34;
  float remain = along * 3.0;
  for (int j = 0; j < 3; j++) {
    float jointRatio = j == 0 ? 1.08 : (j == 1 ? 1.36 : 0.84);
    float take = clamp(remain, 0.0, 1.0);
    ang -= curve * ratio * jointRatio * take * 0.62;
    pos += vec2(cos(ang), sin(ang)) * segLen * take;
    remain -= 1.0;
    segLen *= 0.82;
  }
  vec3 center = vec3(pos.x, pos.y, finger * 0.03);
  float shade = along;
  float pscale = 1.05;
  vec3 col = mix(vec3(0.88, 0.66, 0.50), vec3(0.96, 0.78, 0.62), along);
  if (u > 0.97) { center = vec3(1.35, 0.45 + driver * 1.1, 0.0); col = vec3(0.95, 0.65, 0.25); pscale = 1.5; }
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
