// マイクロインタラクション(GLSL / インスタンス描画)
// いいねボタンから弾ける粒子の位置を頂点シェーダーで求める。
// タップ時刻(0.6s と 2.2s)からの経過だけで位置が決まる。
// @harness geometry=sphere radius=0.24 instances=18

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vAge;
const float TAU = 6.28318530718;

void main() {
  float i = float(gl_InstanceID);
  float lt = fract(uTime / uLoop) * uLoop;
  float age = -1.0;
  if (lt >= 0.6) age = lt - 0.6;
  if (lt >= 2.2) age = lt - 2.2;
  float ang = i / 18.0 * TAU + mod(i, 2.0) * 0.17;
  float speed = 0.85 + mod(i, 3.0) * 0.22;
  float d = speed * age * (1.0 - age * 0.55);
  vec3 center = vec3(cos(ang) * d, 1.0 + sin(ang) * d - 0.35 * age * age, 0.0);
  float alive = step(0.0, age) * step(age, 0.7) * uOn;
  center = mix(vec3(0.0, 1.0, 0.0), center, alive); // 出ていない間はボタンの位置に集まる
  vAge = age;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vAge;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.95, 0.30, 0.42);
  gl_FragColor = vec4(base * (0.45 + 0.8 * ndl), 1.0);
}
