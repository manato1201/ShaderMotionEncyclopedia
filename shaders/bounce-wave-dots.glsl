// 跳ねる波(点が列ごとに跳ぶ)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、遅れ = 列 / 10 × 2.0s、高さ = 0.85 × 4u(1 − u)。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.13 instances=44

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 6
uniform float uCols;     // @default 11
uniform float uRows;     // @default 4
uniform float uSpacing;  // @default 0.36
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2
uniform float uDuration; // @default 0.85
uniform float uReset;    // @default 4.7

varying vec3 vNormalW;
varying float vAmount;

void main() {
  float index = float(gl_InstanceID);
  float col = mod(index, uCols);
  float row = floor(index / uCols);
  float x = (col - (uCols - 1.0) * 0.5) * uSpacing;
  float z = (row - (uRows - 1.0) * 0.5) * uSpacing;
  float delay01 = col / (uCols - 1.0);
  float d = delay01 * uSpread;
  float tt = mod(uTime, uLoop);
  float u = clamp((tt - uStart - d) / uDuration, 0.0, 1.0);
  float a = 4.0 * u * (1.0 - u);
  vec3 p = position;
  vec3 center;
  center = vec3(x, 0.25 + 0.85 * a, z);
  float stretch = a > 0.0 ? 1.0 + 0.18 * abs(1.0 - 2.0 * u) : 1.0;
  p.y *= stretch;
  p.xz /= sqrt(stretch);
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
