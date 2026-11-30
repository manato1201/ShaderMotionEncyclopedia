// ばねで止まる動きを頂点シェーダーで動かす(GLSL / インスタンス描画)
// 減衰ばねの段階応答 s(t) = 1 − e^(−ζωt)(cos ωd·t + (ζω/ωd) sin ωd·t)を時間だけで計算し、球を止まる位置へ降ろす。
// gl_InstanceID ごとに減衰比 ζ を変えて横に並べるので、ζ が小さいほど深く行き過ぎて長く揺れるのが比べられる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.14 instances=5

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uFreq;          // @default 1.4
uniform float uRest;          // @default 0.8
uniform float uHeight;        // @default 1.6
uniform float uCount;         // @default 5
uniform float uSpacing;       // @default 0.6

varying vec3 vNormalW;
varying float vDamping;

float springStep(float t, float freq, float zeta) {
  if (t <= 0.0) return 0.0;
  float w = 6.2831853 * freq;
  float wd = w * sqrt(1.0 - zeta * zeta);
  float e = exp(-zeta * w * t);
  return 1.0 - e * (cos(wd * t) + (zeta * w / wd) * sin(wd * t));
}

void main() {
  float i = float(gl_InstanceID);
  float zeta = 0.15 + 0.15 * i;                       // 0.15 / 0.30 / 0.45 / 0.60 / 0.75
  float x = mod(uTime, uLoop);
  float back = smoothstep(uLoop - 1.0, uLoop - 0.2, x); // 最後に上へ戻す(ループの頭と尻を合わせる)
  float s = springStep(x - 0.5, uFreq, zeta) * (1.0 - back);
  vec3 center = vec3((i - (uCount - 1.0) * 0.5) * uSpacing, uRest + uHeight * (1.0 - s), 0.0);

  vNormalW = normal;
  vDamping = zeta;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vDamping;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.85, 0.78), vec3(0.89, 0.87, 0.84), (vDamping - 0.15) / 0.6);   // 揺れやすいほど差し色
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
