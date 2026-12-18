// アディティブアニメーションを頂点シェーダーで動かす(GLSL)
// 加算の重み value(0..1)で主役の箱に傾きと持ち上がりを足す。歩行の揺れは基本の動きとして常にある。
// デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 4

varying vec3 vNormalW;
varying float vMask;

float smooth01(float a, float b, float x) {
  float u = clamp((x - a) / (b - a), 0.0, 1.0);
  return u * u * (3.0 - 2.0 * u);
}
float valueAt(float ph) {
  float tt = ph * 4.0;
  return smooth01(0.8, 1.6, tt) * (1.0 - smooth01(2.8, 3.6, tt));
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float value = valueAt(ph);
  if (mask > 0.5) {
    float walk = sin(ph * 25.1327) * 0.08;
    pos.x += walk;
    float ang = 0.3 * value;
    vec2 q = pos.xy;
    float c = cos(ang);
    float s = sin(ang);
    pos.xy = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    pos.y += value * 0.35;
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
