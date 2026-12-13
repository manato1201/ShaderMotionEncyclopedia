// 予備動作と伸縮(ためて跳ぶ)を頂点シェーダーで動かす(GLSL)
// 主役の箱だけを時間の式で動かす例。デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 4

varying vec3 vNormalW;
varying float vMask;

float scaleAt(float t) { float ph = mod(t, uLoop); if (ph < 0.6) return 1.0 - 0.28 * smoothstep(0.0, 0.6, ph); if (ph < 1.8) { float u = (ph - 0.6) / 1.2; return 1.0 + 0.25 * abs(1.0 - 2.0 * u) - 0.53 * max(0.0, 1.0 - u / 0.15); } if (ph < 2.2) { float u = (ph - 1.8) / 0.4; return 1.0 - 0.3 * sin(3.1415926 * u) + 0.25 * max(0.0, 1.0 - u / 0.25); } return 1.0; } float jumpY(float t) { float ph = mod(t, uLoop); if (ph < 0.6 || ph >= 1.8) return 0.0; float u = (ph - 0.6) / 1.2; return 1.1 * 4.0 * u * (1.0 - u); }

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float sc = mix(1.0, scaleAt(uTime), mask); pos.y = pos.y * sc + mask * jumpY(uTime); pos.x *= mix(1.0, 1.0 / sqrt(scaleAt(uTime)), mask); pos.z *= mix(1.0, 1.0 / sqrt(scaleAt(uTime)), mask); /* 体積を保つ */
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
