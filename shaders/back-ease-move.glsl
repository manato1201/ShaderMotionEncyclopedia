// 一度だけ行き過ぎる(バック)を頂点シェーダーで動かす(GLSL)
// 主役の箱だけを時間の式で動かす例。デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6

varying vec3 vNormalW;
varying float vMask;

float easeU(float u) { float w = u - 1.0; return 1.0 + 2.70158 * w * w * w + 1.70158 * w * w; }
float progress(float t) {
  float ph = mod(t, uLoop) / uLoop;
  if (ph < 0.1) return 0.0;
  if (ph < 0.5) return easeU((ph - 0.1) / 0.4);
  if (ph < 0.6) return 1.0;
  float u = (ph - 0.6) / 0.4;
  return 1.0 - u * u * (3.0 - 2.0 * u);
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float p = progress(uTime);
  pos.x += mask * (-1.4 + 2.6 * p);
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
