// 線形ブレンドスキニング(関節の皮膚)(GLSL)
// 頂点を2つの骨変換の重み付き平均 p=w·M1p+(1-w)·M2p で変形する。
// 重みは肘の前後で滑らかに遷移。off は重みが段差になる。
// uOn = 1 が技法側、0 が比較側(境目で折れて潰れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=64
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uBlendWidth; // @default 0.55  重み遷移の幅(m)
uniform float uCount; // @default 64
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float bend = 0.25 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.15;
  float x = -1.25 + u * 2.5;
  float ringAng = fract(u * 13.0) * TAU;
  float rad = 0.30 - abs(x) * 0.045;
  float py = cos(ringAng) * rad;
  float pz = sin(ringAng) * rad;
  float w = 0.0;
  if (uOn > 0.5) {
    float k = clamp((x + uBlendWidth) / (2.0 * uBlendWidth), 0.0, 1.0);
    w = k * k * (3.0 - 2.0 * k);
  } else {
    w = x > 0.0 ? 1.0 : 0.0;
  }
  float x2 = x * cos(bend) - py * sin(bend);
  float y2 = x * sin(bend) + py * cos(bend);
  vec3 center = vec3(x * (1.0 - w) + x2 * w, 1.15 + py * (1.0 - w) + y2 * w, pz);
  float shade = w;
  float pscale = 1.05;
  vec3 col = mix(vec3(0.85, 0.64, 0.50), vec3(0.92, 0.72, 0.58), w);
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
