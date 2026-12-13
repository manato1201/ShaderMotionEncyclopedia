// ストロボの断続光(動きを止めて見せる)をフラグメントシェーダーで照らす(GLSL)
// 位相の小数部で点灯と消灯を切り替える方形波を明るさにし、中心からの距離で落とす。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes allow=dark

//== vertex ==
varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform float uTime;        // 秒
uniform float uHz;              // @default 3.25
uniform float uDuty;            // @default 0.14
uniform float uAmbient;         // @default 0.1

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float ph = uTime * uHz;
  float onPulse = 1.0 - smoothstep(uDuty - 0.02, uDuty + 0.02, ph - floor(ph));
  vec3 L = normalize(vec3(0.3, 0.85, 0.45));
  float ndl = max(dot(n, L), 0.0);
  float fall = 1.0 / (1.0 + 0.08 * (vWorld.x * vWorld.x + vWorld.z * vWorld.z));
  vec3 col = vec3(0.84, 0.82, 0.78) * (uAmbient + onPulse * (0.3 + 0.7 * ndl) * fall * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
