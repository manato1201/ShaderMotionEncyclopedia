// 攻撃コンボを頂点シェーダーで動かす(GLSL)
// 3 段の踏み込みと剣の角度を箱の動きで示す。off は同じ斬撃の繰り返し。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
uniform float uOn;     // 比較用: 1 = 効果あり / 0 = なし // @default 1
varying vec3 vNormalW;
varying float vMask;
varying float vValue;

void main() {
  vec3 pos = position;
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float value = 0.0;
  float ph = mod(uTime, uLoop) / uLoop;
  float stage = floor(ph * 3.0);
  float sp = fract(ph * 3.0);
  float swing = smoothstep(0.25, 0.42, sp) * (1.0 - smoothstep(0.55, 0.9, sp));
  float dir = (uOn > 0.5 && stage > 0.5) ? -1.0 : 1.0;
  value = swing * dir;
  pos.x += mask * (0.12 * stage * uOn + swing * 0.10);
  pos.z += mask * swing * 0.16 * dir;
  pos.y += mask * swing * (stage > 1.5 ? -0.10 : 0.03) * uOn;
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
