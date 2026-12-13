// 崩れる壁(遅れの伝播)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// れんがの遅れは衝撃点からの距離 / 伝播速度。遅れた分だけ落下の開始がずれる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.09 instances=40

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 7
uniform float uCount; // @default 40
uniform float uSpeed; // @default 2.2
uniform float uGravity; // @default 4.9

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float col = mod(i, 8.0);
  float row = floor(i / 8.0);
  float offset = mod(row, 2.0) * 0.21;
  float hx = (col - 3.5) * 0.42 + offset - 0.105;
  float hy = 0.105 + row * 0.21;
  float x = mod(t, uLoop);
  float tau = x - 0.7;
  float dist = length(vec2(hx + 1.7, hy - 0.1));
  float tt = tau - dist / uSpeed;
  if (tt <= 0.0) return vec3(hx, hy, 0.0);
  float restY = 0.105 + fract(sin(i * 3.0 * 127.1) * 43758.5453) * 0.16;
  float fall = sqrt(2.0 * max(hy - restY, 0.01) / uGravity);
  float y = max(hy - 0.5 * uGravity * min(tt, fall) * min(tt, fall), restY);
  float u = min(tt / fall, 1.0);
  vec3 p = vec3(hx + 0.45 * u, y, 0.0);
  return mix(p, vec3(hx, hy, 0.0), smoothstep(5.4, 6.6, x));
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
