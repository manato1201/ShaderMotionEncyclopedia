// 転がる球(滑らない条件)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 滑らない条件は回転角 = 移動 / 半径。半径が小さい球ほど速く回る。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.26 instances=3

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uCount; // @default 3
uniform float uAmp; // @default 1.3

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float w = 6.2831853 / uLoop;
  float x = uAmp * sin(w * t + i * 0.9);
  // 位相をずらした 3 つのレーン(半径は共通)。回転は位置 / 半径で決まる
  return vec3(x, 0.42 + i * 0.62, -0.4 + i * 0.4);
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
