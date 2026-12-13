// 大きさの波(中心から膨らむ)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、遅れ = 中心からの距離 / 最大距離 × 2.2s、倍率 = 0.55 + 0.95 × 山。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.13 instances=63

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 6
uniform float uCols;     // @default 9
uniform float uRows;     // @default 7
uniform float uSpacing;  // @default 0.42
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2.2
uniform float uDuration; // @default 1.2
uniform float uReset;    // @default 4.7

varying vec3 vNormalW;
varying float vAmount;

void main() {
  float index = float(gl_InstanceID);
  float col = mod(index, uCols);
  float row = floor(index / uCols);
  float x = (col - (uCols - 1.0) * 0.5) * uSpacing;
  float z = (row - (uRows - 1.0) * 0.5) * uSpacing;
  float maxR = length(vec2((uCols - 1.0) * 0.5, (uRows - 1.0) * 0.5)) * uSpacing;
  float delay01 = length(vec2(x, z)) / maxR;
  float d = delay01 * uSpread;
  float tt = mod(uTime, uLoop);
  float u = clamp((tt - uStart - d) / uDuration, 0.0, 1.0);
  float a = (u <= 0.0 || u >= 1.0) ? 0.0 : pow(sin(3.14159265 * u), 1.5);
  vec3 p = position;
  vec3 center;
  center = vec3(x, 0.3, z);
  p *= 0.55 + 0.95 * a;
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
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(0.60, 0.55, 1.0), clamp(vAmount, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl) + vec3(0.60, 0.55, 1.0) * 0.25 * vAmount, 1.0);
}
