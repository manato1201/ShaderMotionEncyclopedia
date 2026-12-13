// 風の力と抵抗(終端速度)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 線形抵抗では v = (F/c)·(1 − e^(−t/τ))、τ = m/c。速さは終端速度へ近づく。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.09 instances=10

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 5
uniform float uCount; // @default 10
uniform float uForce; // @default 2.4
uniform float uMass; // @default 2
uniform float uDrag; // @default 1.2

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  float tau = clamp(min(x - 0.5, 2.0), 0.0, 2.0);
  float vTerm = uForce / uDrag;
  float tc = uMass / uDrag;
  float e = 1.0 - exp(-tau / tc);
  float px = vTerm * (tau - tc * e);
  float back = smoothstep(3.2, 4.4, x);
  if (i < 0.5) {
    return vec3(-1.75 + px * (1.0 - back), 0.55, 0.0);
  }
  // 風の筋の点: 相対速度で流れる
  float phase = fract((i - 1.0) * 0.37 + 0.6 * x - 0.18 * px * (1.0 - back));
  float lane = mod(i - 1.0, 4.0);
  return vec3(-2.3 + phase * 4.6, 0.45 + lane * 0.3, -0.4);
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
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.25, 0.85, 0.78), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
