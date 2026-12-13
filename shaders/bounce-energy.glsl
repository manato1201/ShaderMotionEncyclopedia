// 弾むたびに低くなる球を頂点シェーダーで動かす(GLSL)
// 反発係数 e で跳ね返る速さが e 倍になるので、最高点は e の2乗倍ずつ下がる。
// for ループで飛行時間を積算し、今が何回目の弾みの中かを決めて放物線の高さを求める。
// 弾み終わって静止したあと、5.2秒からループの終わりまで元の高さへ持ち上げて循環させる。
// Three.js の ShaderMaterial に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.6 instances=1

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6
uniform float uRestitution; // @default 0.72
uniform float uHeight0;     // @default 1.8
uniform float uGravity;     // @default 9.8
uniform float uRadius;      // @default 0.22
uniform float uLiftStart;   // @default 5.2

varying vec3 vNormalW;
varying float vH;

// 球の下端と床の間の高さ
float bounceHeight(float t) {
  float x = mod(t, uLoop);
  if (x >= uLiftStart) {
    // 静止した球を元の高さへ持ち上げる(smoothstep で両端とも速度0)
    float u = (x - uLiftStart) / (uLoop - uLiftStart);
    return uHeight0 * u * u * (3.0 - 2.0 * u);
  }
  float fallTime = sqrt(2.0 * uHeight0 / uGravity);
  if (x < fallTime) {
    return uHeight0 - 0.5 * uGravity * x * x;  // 最初の自由落下
  }
  float elapsed = fallTime;
  float apex = uHeight0;
  for (int k = 1; k <= 16; k++) {
    apex *= uRestitution * uRestitution;  // 最高点は毎回 e の2乗倍
    float flight = 2.0 * sqrt(2.0 * apex / uGravity);
    if (x < elapsed + flight) {
      float tau = x - elapsed;
      float v = sqrt(2.0 * uGravity * apex);  // 跳ね上がりの速さ
      return v * tau - 0.5 * uGravity * tau * tau;
    }
    elapsed += flight;
  }
  return 0.0;  // 弾み終わって静止
}

void main() {
  float h = bounceHeight(uTime);
  vec3 center = vec3(0.0, uRadius + h, 0.0);

  vNormalW = normal;
  vH = h / uHeight0;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vH;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.85, 0.32, 0.27), vec3(1.0, 0.62, 0.42), vH);  // 高いほど明るく
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
