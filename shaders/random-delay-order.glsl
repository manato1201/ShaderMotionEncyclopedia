// ばらばらの順番(固定シードの乱数)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から列と行を求め、遅れ = hash(番号 + 1) × 2.4s。
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の並びでも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.11 instances=48

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 6
uniform float uCols;     // @default 8
uniform float uRows;     // @default 6
uniform float uSpacing;  // @default 0.44
uniform float uStart;    // @default 0.4
uniform float uSpread;   // @default 2.4
uniform float uDuration; // @default 1.1
uniform float uReset;    // @default 4.7

varying vec3 vNormalW;
varying float vAmount;

void main() {
  float index = float(gl_InstanceID);
  float col = mod(index, uCols);
  float row = floor(index / uCols);
  float x = (col - (uCols - 1.0) * 0.5) * uSpacing;
  float z = (row - (uRows - 1.0) * 0.5) * uSpacing;
  float delay01 = fract(sin((index + 1.0) * 12.9898) * 43758.5453);
  float d = delay01 * uSpread;
  float tt = mod(uTime, uLoop);
  float u = clamp((tt - uStart - d) / uDuration, 0.0, 1.0);
  float a = (u <= 0.0 || u >= 1.0) ? 0.0 : pow(sin(3.14159265 * u), 1.5);
  vec3 p = position;
  vec3 center;
  center = vec3(x, 0.25 + 0.65 * a, z);
  p *= 1.0 + 0.25 * a;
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
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(1.0, 0.44, 0.38), clamp(vAmount, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl) + vec3(1.0, 0.44, 0.38) * 0.25 * vAmount, 1.0);
}
