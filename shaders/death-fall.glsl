// 倒れるモーションを頂点シェーダーで動かす(GLSL)
// 倒れ具合 value(0=直立、1=倒れた)で主役の箱を足元中心に前へ倒す。落下は二乗で加速する。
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
  if (tt < 1.0) return 0.0;
  if (tt < 1.9) { float u = (tt - 1.0) / 0.9; return u * u; }
  if (tt < 4.2) {
    float u = tt - 1.9;
    float bounce = 0.102 * exp(-2.6 * u) * sin(u * 13.0);
    return 1.0 - max(bounce, 0.0);
  }
  if (tt < 5.4) { float u = (tt - 4.2) / 1.2; return 1.0 - u * u * (3.0 - 2.0 * u); }
  return 0.0;
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float value = valueAt(ph);
  if (mask > 0.5) {
    float ang = 1.5359 * value;
    vec2 q = vec2(pos.z, pos.y);
    float c = cos(ang);
    float s = sin(ang);
    q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    pos.z = q.x;
    pos.y = q.y;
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
