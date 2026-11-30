// 弾んで止まる動きを頂点シェーダーで動かす(GLSL / インスタンス描画)
// 落とし始めてからの時刻 τ が何回目の弾みの区間にあるかを、空中の時間 2·t0·e^n を順に引いて決め、その区間の放物線で高さを出す。
// 物理演算も前のフレームの状態も使わない。gl_InstanceID ごとに反発係数 e を 0.4 / 0.6 / 0.75 / 0.9 に変えて並べる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.12 instances=4

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 5
uniform float uHeight;        // @default 1.6
uniform float uGravity;       // @default 9.8
uniform float uSpacing;       // @default 0.7
uniform float uRadius;        // @default 0.12

varying vec3 vNormalW;
varying float vE;

float bounceAt(float tau, float e) {
  if (tau <= 0.0) return uHeight;
  float t0 = sqrt(2.0 * uHeight / uGravity);
  if (tau < t0) return uHeight - 0.5 * uGravity * tau * tau;
  float rest = tau - t0;
  float en = 1.0;
  for (int n = 1; n <= 40; n++) {
    en *= e;
    float air = 2.0 * t0 * en;
    if (air < 1e-3) break;
    if (rest < air) {
      float v = uGravity * t0 * en;               // 跳ね返る速さ
      return v * rest - 0.5 * uGravity * rest * rest;
    }
    rest -= air;
  }
  return 0.0;                                     // 止まった
}

void main() {
  float i = float(gl_InstanceID);
  float e = i < 0.5 ? 0.4 : i < 1.5 ? 0.6 : i < 2.5 ? 0.75 : 0.9;
  float x = mod(uTime, uLoop);
  float y = bounceAt(x - 0.3, e);
  float back = smoothstep(uLoop - 1.0, uLoop - 0.2, x);   // 最後に元の高さへ戻す
  y = mix(y, uHeight, back);
  vec3 center = vec3((i - 1.5) * uSpacing, uRadius + y, 0.0);

  vNormalW = normal;
  vE = e;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vE;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), (vE - 0.4) / 0.5);   // よく弾むほど差し色
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
