// 渦巻きの順番(外周から中心へ)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、遅れ = 渦巻きの順番 / 48 × 2.6s。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.11 instances=49

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 6
uniform float uCols;     // @default 7
uniform float uRows;     // @default 7
uniform float uSpacing;  // @default 0.46
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2.6
uniform float uDuration; // @default 1
uniform float uReset;    // @default 4.7

varying vec3 vNormalW;
varying float vAmount;

void main() {
  float index = float(gl_InstanceID);
  float col = mod(index, uCols);
  float row = floor(index / uCols);
  float x = (col - (uCols - 1.0) * 0.5) * uSpacing;
  float z = (row - (uRows - 1.0) * 0.5) * uSpacing;
  float layer = min(min(col, row), min(uCols - 1.0 - col, uRows - 1.0 - row));
  float side = uCols - 2.0 * layer;
  float startN = uCols * uCols - side * side;
  float off = 0.0;
  if (row == layer) off = col - layer;
  else if (col == uCols - 1.0 - layer) off = side - 1.0 + (row - layer);
  else if (row == uRows - 1.0 - layer) off = 2.0 * (side - 1.0) + (uCols - 1.0 - layer - col);
  else off = 3.0 * (side - 1.0) + (uRows - 1.0 - layer - row);
  float delay01 = (startN + off) / (uCols * uCols - 1.0);
  float d = delay01 * uSpread;
  float tt = mod(uTime, uLoop);
  float u = clamp((tt - uStart - d) / uDuration, 0.0, 1.0);
  float a = (u <= 0.0 || u >= 1.0) ? 0.0 : pow(sin(3.14159265 * u), 1.5);
  vec3 p = position;
  vec3 center;
  center = vec3(x, 0.18 + 0.35 * a, z);
  p.y *= 1.0 + 2.2 * a;
  vNormalW = normal;
  vAmount = a;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + p, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vAmount;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(1.0, 0.69, 0.34), clamp(vAmount, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl) + vec3(1.0, 0.69, 0.34) * 0.25 * vAmount, 1.0);
}
