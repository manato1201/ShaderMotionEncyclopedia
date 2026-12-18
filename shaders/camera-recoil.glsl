// カメラのリコイルを頂点シェーダーで動かす(GLSL)
// 跳ね上がり value(0..1 付近)で主役の箱を持ち上げて後ろへ下げる。発砲はループに 4 回。
// デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6

varying vec3 vNormalW;
varying float vMask;

float valueAt(float ph) {
  float tt = ph * 6.0;
  float pitch = 0.0;
  for (int i = 0; i < 4; i++) {
    float shot = 0.5 + float(i) * 1.5;
    float dt = tt - shot;
    if (dt >= 0.0 && dt < 1.4) {
      pitch += (1.0 - exp(-30.0 * dt)) * exp(-5.5 * dt);
    }
  }
  return pitch;
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float value = valueAt(ph);
  if (mask > 0.5) {
    pos.y += value * 0.55;
    pos.z += value * 0.3;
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
