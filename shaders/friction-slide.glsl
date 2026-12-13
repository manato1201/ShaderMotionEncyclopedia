// 摩擦で止まる(滑走距離)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 減速度 a = μ·g は一定。位置は x = v0·τ − ½·a·τ²、止まる距離は v0²/(2a)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.14 instances=5

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 5
uniform float uCount; // @default 5
uniform float uSpeed; // @default 1.8
uniform float uMu; // @default 0.36
uniform float uGravity; // @default 5

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  if (i < 0.5) {
    float a = uMu * uGravity;
    float tau = clamp(min(x - 0.5, 1.6), 0.0, uSpeed / a);
    float px = uSpeed * tau - 0.5 * a * tau * tau;
    float back = smoothstep(3.2, 4.4, x);
    return vec3(-1.55 + px * (1.0 - back), 0.45, 0.0);
  }
  return vec3(-1.55 + (i - 1.0) * 0.9, 0.16, 0.0);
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
