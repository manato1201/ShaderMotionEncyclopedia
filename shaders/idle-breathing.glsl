// 待機中の呼吸(アイドル)を頂点シェーダーで動かす(GLSL)
// 主役の箱だけを時間の式で動かす例。デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 4

varying vec3 vNormalW;
varying float vMask;

float breathAt(float t) { float ph = mod(t, uLoop); if (ph < 1.6) return smoothstep(0.0, 1.6, ph); return 1.0 - smoothstep(1.6, 4.0, ph); }

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float b = breathAt(uTime) * mask; pos.x *= 1.0 + 0.06 * b; pos.z *= 1.0 + 0.05 * b; pos.y += 0.036 * b * (pos.y / 1.6);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vMask = mask;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vMask;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.57, 0.60), vec3(1.0, 0.44, 0.38), vMask);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
