// 水しぶき(GLSL / インスタンス描画)
// 水滴の弾道を頂点シェーダーで再現する。gl_InstanceID から水滴の種を作り、
// 着水時刻からの経過だけで位置を決める。係数はループで割り切れるので頭と尻が一致する。
// @harness geometry=sphere radius=0.03 instances=140

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
uniform float uCount;   // @default 140
varying vec3 vNormalW;
varying float vFade;
const float TAU = 6.28318530718;

float hash1(float i, float seed) {
  return fract(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

void main() {
  float i = float(gl_InstanceID);
  float lt = fract(uTime / uLoop) * uLoop;
  float ang = hash1(i, 31.0) * TAU;
  float spread = 0.25 + hash1(i, 37.0) * 0.75;
  float speed = 1.2 + (1.0 - spread) * 1.4 + hash1(i, 41.0) * 0.4;
  float tilt = 0.35 + spread * 0.75;
  vec3 vel = vec3(cos(ang) * sin(tilt) * speed,
                  cos(tilt) * speed * 1.35,
                  sin(ang) * sin(tilt) * speed);
  float age = lt - 0.7 - hash1(i, 47.0) * 0.12;   // 着水 0.7s から
  vec3 center = vec3(vel.x * age, 0.35 + vel.y * age - 4.9 * age * age, vel.z * age);
  float alive = step(0.0, age) * step(0.35, center.y) * uOn;
  center = mix(vec3(0.0, -1.0, 0.0), center, alive);  // 空中でなければ水面下へ隠す
  vFade = alive;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFade;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.55, 0.82, 0.90);
  gl_FragColor = vec4(base * (0.35 + 0.85 * ndl), 1.0);
}
