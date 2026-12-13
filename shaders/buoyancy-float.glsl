// 浮力で浮く(喫水と揺れ)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 浮く物体は喫水を中心に減衰しながら揺れる。沈む割合は密度比で決まる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.11 instances=9

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uCount; // @default 9
uniform float uDraft; // @default 0.3
uniform float uAmp; // @default 0.22

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  if (i < 0.5) {
    // 浮く球: 喫水を中心に減衰しながら揺れ、最後に持ち上げて戻す
    float tau = max(x - 0.4, 0.0);
    float w = 3.14159265;   // 周期 2.0s
    float depth = uDraft - uAmp * exp(-0.12 * w * tau) * cos(w * tau);
    float back = smoothstep(4.8, 5.8, x);
    depth = mix(depth, uDraft - uAmp, back);
    return vec3(0.0, 1.05 - depth + 0.25, 0.0);
  }
  // 水面の点
  float k = i - 1.0;
  return vec3(-0.95 + k * 0.27, 1.05 + 0.02 * sin(3.14159265 * t + k), 0.45);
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
