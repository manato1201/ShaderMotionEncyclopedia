// ノックバック(GLSL / インスタンス描画)
// 足元の土煙の粒子を頂点シェーダーで置く。被弾者の後退距離は指数減衰
// D×(1−exp(−3t)) で、Three.js 版と同じ関数。土煙は滑っている間だけ広がる。
// @harness geometry=sphere radius=0.04 instances=48

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vSlide;

float hash1(float i, float seed) {
  return fract(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

float displacement(float lt, float on) {
  if (on < 0.5 || lt < 1.0) return 0.0;
  if (lt < 2.6) return 1.6 * (1.0 - exp(-3.0 * (lt - 1.0)));
  float u = (lt - 2.6) / 1.4;
  float peak = 1.6 * (1.0 - exp(-4.8));
  return peak * (1.0 - smoothstep(0.0, 1.0, u));
}

void main() {
  float i = float(gl_InstanceID);
  float lt = fract(uTime / uLoop) * uLoop;
  float disp = displacement(lt, uOn);
  float vel = (displacement(lt + 0.01, uOn) - displacement(lt - 0.01, uOn)) / 0.02;
  float slide = clamp(abs(vel) / 2.5, 0.0, 1.0);
  float age = fract(hash1(i, 3.0) + lt * 1.4);
  vec3 center = vec3(0.15 + disp - age * 0.7 + (hash1(i, 5.0) - 0.5) * 0.4,
                     0.12 + age * 0.3,
                     (hash1(i, 7.0) - 0.5) * 0.55);
  center.y -= (1.0 - slide) * 1.0;   // 滑っていない間は地面下へ隠す
  vSlide = slide;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vSlide;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.72, 0.62, 0.48);
  gl_FragColor = vec4(base * (0.35 + 0.8 * ndl), 1.0);
}
