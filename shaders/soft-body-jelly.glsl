// ソフトボディを頂点シェーダーで動かす(GLSL)
// 高さ依存の潰れと減衰振動。off は変形なし。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 4
uniform float uOn;     // 比較用: 1 = 効果あり / 0 = なし // @default 1
varying vec3 vNormalW;
varying float vMask;
varying float vValue;

void main() {
  vec3 pos = position;
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float value = 0.0;
  float ph = mod(uTime, uLoop) / 2.0;
  float bounce = abs(sin(ph * 3.14159265));
  float impact = pow(1.0 - bounce, 3.0);
  float wobble = sin(ph * 25.132741) * exp(-3.0 * fract(ph)) * 0.12;
  float squash = (impact * 0.52 + wobble) * uOn;
  value = squash;
  float hgt = clamp(pos.y / 1.6, 0.0, 1.0);
  float local = squash * (1.15 - hgt * 0.45);
  pos.y *= 1.0 - local;
  float widen = 1.0 + local * 0.55;
  pos.x *= widen;
  pos.z *= widen;
  pos.y += mask * bounce * 0.55;
  vValue = value;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vMask = mask;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vMask;
varying float vValue;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.57, 0.60), vec3(0.25, 0.85, 0.78), vMask);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl) + vMask * clamp(vValue, 0.0, 1.0) * 0.15, 1.0);
}
