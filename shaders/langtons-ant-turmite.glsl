// ラングトンの蟻(GLSL)
// ラングトンの蟻そのもの:白で右・黒で左へ曲がり色を反転して進む。
// 軌跡の点を順に置く。off は初期配置のまま。
// uOn = 1 が技法側、0 が比較側(白いタイルの面)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=512
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uSteps; // @default 900  シミュレーション歩数
uniform float uCount; // @default 512
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float gridState[864];
  for (int k = 0; k < 864; k++) gridState[k] = 0.0;
  int antX = 18;
  int antY = 12;
  int antDir = 0;
  float myStep = u * uSteps;
  float maxStep = uOn > 0.5 ? ph * uSteps : 0.0;
  vec3 center = vec3(0.0, 1.1, 0.0);
  float found = 0.0;
  for (int stepI = 0; stepI < 900; stepI++) {
    if (float(stepI) >= myStep && found < 0.5) {
      center = vec3((float(antX) / 35.0 - 0.5) * 4.2, 0.25 + float(antY) / 23.0 * 1.9, 0.0);
      found = 1.0;
    }
    int cellI = antY * 36 + antX;
    float state = gridState[cellI];
    if (state < 0.5) {
      antDir = antDir + 1;
      if (antDir > 3) antDir = 0;
      gridState[cellI] = 1.0;
    } else {
      antDir = antDir - 1;
      if (antDir < 0) antDir = 3;
      gridState[cellI] = 0.0;
    }
    if (antDir == 0) antY += 1;
    if (antDir == 1) antX += 1;
    if (antDir == 2) antY -= 1;
    if (antDir == 3) antX -= 1;
    if (antX < 0) antX += 36;
    if (antX > 35) antX -= 36;
    if (antY < 0) antY += 24;
    if (antY > 23) antY -= 24;
  }
  float visible = myStep <= maxStep ? 1.0 : 0.0;
  float shade = u;
  float pscale = visible > 0.5 ? 0.85 : 0.001;
  vec3 col = mix(vec3(0.25, 0.55, 0.90), vec3(0.95, 0.55, 0.25), u);
  if (u < 0.02) {
    center = vec3((u / 0.02 - 0.5) * 4.2, 0.18, 0.0);
    pscale = 0.7;
    col = vec3(0.45, 0.48, 0.55);
  }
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
