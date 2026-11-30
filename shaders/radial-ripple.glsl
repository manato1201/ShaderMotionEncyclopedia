// 中心から広がる波紋を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID から格子の位置を求め、中心からの距離 r で遅らせて減衰させた高さを足す。
//   h(r, t) = A · e^(−r / D) · sin(2π · (t / T − r / λ))
// CPU で毎フレーム行列を書き換えなくてよいので、数千個の格子でも 1 回の描画で済む。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.09 instances=121

//== vertex ==
uniform float uTime;          // 秒
uniform float uCount;         // @default 11
uniform float uSpacing;       // @default 0.36
uniform float uAmplitude;     // @default 0.35
uniform float uWavelength;    // @default 2.4
uniform float uPeriod;        // @default 1.6
uniform float uDecay;         // @default 3
uniform float uBase;          // @default 0.6

varying vec3 vNormalW;
varying float vLift;

void main() {
  float k = float(gl_InstanceID);
  float half_ = (uCount - 1.0) * uSpacing * 0.5;
  vec2 cell = vec2(mod(k, uCount), floor(k / uCount)) * uSpacing - half_;
  float r = length(cell);
  float h = uAmplitude * exp(-r / uDecay) * sin(6.2831853 * (uTime / uPeriod - r / uWavelength));
  vec3 center = vec3(cell.x, uBase + h, cell.y);

  vNormalW = normal;
  vLift = clamp(h / uAmplitude, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vLift;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.58, 0.61), vec3(0.25, 0.85, 0.78), vLift);   // 持ち上がるほど差し色
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
