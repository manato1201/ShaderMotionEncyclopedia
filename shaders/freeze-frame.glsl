// フリーズフレームを頂点シェーダーで動かす(GLSL)
// 動作の進み value(0..1)で主役の箱を跳ばせる。頂点 value=0.5 で 2 秒間止まる。
// デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6

varying vec3 vNormalW;
varying float vMask;

float easeInOut(float u) { return u * u * (3.0 - 2.0 * u); }
float valueAt(float ph) {
  float tt = ph * 6.0;
  if (tt < 1.0) return 0.25 * easeInOut(tt);
  if (tt < 2.0) return 0.25 + 0.25 * easeInOut(tt - 1.0);
  if (tt < 4.0) return 0.5;
  if (tt < 5.0) return 0.5 + 0.3 * easeInOut(tt - 4.0);
  return 0.8 + 0.2 * easeInOut(tt - 5.0);
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float value = valueAt(ph);
  if (mask > 0.5) {
    float airU = clamp((value - 0.25) / 0.55, 0.0, 1.0);
    float h = (value > 0.25 && value < 0.8) ? 1.05 * 4.0 * airU * (1.0 - airU) : 0.0;
    pos.y += h * 0.6;
    pos.x += -0.8 + 1.6 * clamp((value - 0.2) / 0.65, 0.0, 1.0);
  }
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
  vec3 base = mix(vec3(0.55, 0.57, 0.60), vec3(1.0, 0.69, 0.34), vMask);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
