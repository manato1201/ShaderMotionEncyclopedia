// 回避ローリングを頂点シェーダーで動かす(GLSL)
// 進み具合 p(0=左、1=右)で主役の箱を -360° 回しながら横へ運ぶ。一回転と移動距離 2.5 が同期する。
// デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 5

varying vec3 vNormalW;
varying float vMask;

float easeInOut(float u) { return u * u * (3.0 - 2.0 * u); }
float valueAt(float ph) {
  if (ph < 0.12) return 0.0;
  if (ph < 0.42) return easeInOut((ph - 0.12) / 0.3);
  if (ph < 0.58) return 1.0;
  if (ph < 0.88) return 1.0 - easeInOut((ph - 0.58) / 0.3);
  return 0.0;
}

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float value = valueAt(ph);
  if (mask > 0.5) {
    float ang = -6.2831853 * value;
    vec2 q = pos.xy - vec2(0.0, 0.8);
    float c = cos(ang);
    float s = sin(ang);
    q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    pos.xy = q + vec2(-1.25 + 2.5 * value, 0.8);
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
