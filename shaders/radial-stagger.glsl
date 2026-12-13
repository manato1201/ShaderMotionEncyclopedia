// 中心から広がる時間差を頂点シェーダーで再現する(GLSL)
// モデルの原点(物の中心)の XZ 座標から中心までの距離を測り、遅れを距離に比例させる。
//   遅れ = 距離 × uDelayPerUnit
//   高さ = uAmplitude · (0.5 − 0.5·cos(2π(uTime − 遅れ) / uLoop))
// 物ごとに位相がずれるので、時間を進めると山が中心から外へ広がって見える。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;           // 秒
uniform float uLoop;           // @default 2.4
uniform float uDelayPerUnit;   // @default 0.45
uniform float uAmplitude;      // @default 0.85

varying vec3 vNormal;
varying float vLift01;         // 高さの割合 0..1(色に使う)

void main() {
  vec3 center = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float dist = length(center.xz);
  float delay = dist * uDelayPerUnit;
  float phase = (uTime - delay) / uLoop;
  float lift01 = 0.5 - 0.5 * cos(6.2831853 * phase);

  vec4 world = modelMatrix * vec4(position, 1.0);
  world.y += uAmplitude * lift01;
  vLift01 = lift01;
  vNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormal;
varying float vLift01;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.53, 0.49), vec3(0.25, 0.85, 0.78), vLift01);
  vec3 col = base * (0.25 + 0.85 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
