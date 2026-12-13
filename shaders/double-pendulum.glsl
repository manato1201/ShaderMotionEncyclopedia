// 二重振り子(関節がもう一つある)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 二つの腕の角度は二つのモードのコサインの重ね合わせ。先端の残像は時刻をずらして同じ式で求める。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.055 instances=26

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uCount; // @default 26
uniform float uArm; // @default 0.85
uniform float uAmp1; // @default 0.5
uniform float uAmp2; // @default 0.28

varying vec3 vNormalW;
varying float vFrac;

vec2 tipAt(float t) {
  float w1 = 6.2831853 * 5.0 / uLoop;
  float w2 = 6.2831853 * 12.0 / uLoop;
  float a1 = uAmp1 * cos(w1 * t) + uAmp2 * cos(w2 * t);
  float a2 = uAmp1 * cos(w1 * t) - 0.40 * cos(w2 * t);
  vec2 joint = uArm * vec2(sin(a1), -cos(a1));
  return joint + uArm * vec2(sin(a2), -cos(a2));
}

vec3 centerOf(float i, float t) {
  // 先端の残像: 時刻を少しずつ戻して同じ式で求める
  vec2 tip = tipAt(t - i * 0.07);
  return vec3(tip.x, 2.3 + tip.y, 0.0);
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
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.6, 0.55, 1.0), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
