// 球の衝突(運動量の受け渡し)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 衝突後の速度は保存則から v1' = 0、v2' = 1.8。位置は衝突の前後で等速運動を切り替える。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.17 instances=6

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 5
uniform float uCount; // @default 6
uniform float uV1; // @default 1.2
uniform float uV2; // @default -0.6

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  float tau = x < 2.5 ? x - 1.4 : uLoop - x - 1.4;
  if (i < 0.5) {
    // 重い球: 衝突後は止まる(v1' = 0)
    float px = tau < 0.0 ? -0.2 + uV1 * tau : -0.2;
    return vec3(px, 0.55, 0.0);
  }
  if (i < 1.5) {
    // 軽い球: 衝突後は v2' = 1.8 で飛ぶ
    float px = tau < 0.0 ? 0.2 + uV2 * tau : 0.2 + 1.8 * tau;
    return vec3(px, 0.55, 0.0);
  }
  // レールの目印
  return vec3(-1.8 + (i - 2.0) * 1.2, 0.18, 0.0);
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
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.44, 0.38), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
