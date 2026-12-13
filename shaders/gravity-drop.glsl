// 自由落下(加速しながら落ちる)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 落下の式 y = h − ½·g·τ² を、主役と等時間間隔の残像に当てる。残像の間隔が下ほど広がるのが加速の証拠。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.13 instances=9

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 4
uniform float uCount; // @default 9
uniform float uHeight; // @default 1.6
uniform float uGravity; // @default 3.2

varying vec3 vNormalW;
varying float vFrac;

float dropY(float tau) {
  float T = sqrt(2.0 * uHeight / uGravity);   // 落ちきるまでの秒数(1.0s)
  float x = clamp(tau, 0.0, T);
  return uHeight - 0.5 * uGravity * x * x;    // 距離は時間の二乗
}

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  float T = sqrt(2.0 * uHeight / uGravity);
  if (i < 0.5) {
    // 主役: 0.5s 構えて落ち、最後に持ち上げて戻す
    float y = dropY(x - 0.5);
    float back = smoothstep(2.6, 3.6, x);
    return vec3(0.0, 0.35 + mix(y, uHeight, back), 0.0);
  }
  // 残像: 等時間間隔の位置に置いたまま(間隔が下ほど広い)
  float tau = T * i / uCount;
  return vec3(-0.85, 0.35 + dropY(tau), 0.0);
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
