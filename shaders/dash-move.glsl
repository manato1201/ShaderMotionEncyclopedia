// ダッシュ(GLSL / インスタンス描画)
// 速度線の粒子を頂点シェーダーで流す。速度カーブ(構え→加速→疾走→減速)は
// Three.js 版と同じ区分関数で、粒子の流れの速さが速度に比例する。
// @harness geometry=sphere radius=0.03 instances=40

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vSpeed;

float hash1(float i, float seed) {
  return fract(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

float dashSpeed(float lt, float on) {
  if (on < 0.5) return 3.0;
  if (lt < 0.6) return 0.4 * (1.0 - lt / 0.6);
  if (lt < 1.2) return 9.0 * smoothstep(0.6, 1.2, lt);
  if (lt < 3.0) return 9.0 - (lt - 1.2) * 0.55;
  float u = (lt - 3.0);
  return 8.01 * (1.0 - smoothstep(0.0, 1.0, u)) + 0.4 * smoothstep(0.0, 1.0, u);
}

void main() {
  float i = float(gl_InstanceID);
  float lt = fract(uTime / uLoop) * uLoop;
  float speed = dashSpeed(lt, uOn);
  // 流れの位置は時刻と速度の積で近似する(粒子ごとの位相をずらす)
  float flow = fract(hash1(i, 3.0) + uTime * speed * 0.14);
  vec3 center = vec3(2.6 - flow * 5.6,
                     0.25 + hash1(i, 5.0) * 1.7,
                     -0.9 + hash1(i, 7.0) * 1.8);
  vSpeed = speed;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vSpeed;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.6, 0.65, 0.7), vec3(1.0, 0.85, 0.6), clamp((vSpeed - 3.0) / 6.0, 0.0, 1.0));
  gl_FragColor = vec4(base * (0.4 + 0.8 * ndl), 1.0);
}
