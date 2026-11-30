// 手持ちの揺れを頂点シェーダーで再現する(GLSL)
// カメラの位置・見る点・上向き(ロール)に、周期的な値ノイズの fBm を足し、ビュー行列をシェーダーの中で組み立てる。
// ノイズの格子を周期 P で折り返すので、uLoop 秒で揺れが一周してつながる(uFreq × uLoop を整数にする)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・projectionMatrix は Three.js が渡す(ビュー行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;       // 秒
uniform float uLoop;       // @default 8
uniform float uFreq;       // @default 1.5
uniform float uSeed;       // @default 7
uniform vec3 uPosAmp;      // @default 0.06,0.05,0.04
uniform vec3 uRotAmp;      // @default 1.2,1.0,2.0
uniform vec3 uEye;         // @default 0,1.4,6
uniform vec3 uTarget;      // @default 0,0.8,0

varying vec3 vNormalW;
varying float vDepth;

float hash(float i, float seed) {
  return fract(sin(i * 12.9898 + seed * 78.233) * 43758.5453);
}

// 周期 period で繰り返す値ノイズ(-1..1)
float loopNoise(float x, float period, float seed) {
  float i = floor(x), f = x - i;
  float u = f * f * (3.0 - 2.0 * f);
  float a = hash(mod(i, period), seed);
  float b = hash(mod(i + 1.0, period), seed);
  return mix(a, b, u) * 2.0 - 1.0;
}

float loopFbm(float x, float period, float seed) {
  float v = 0.0, a = 0.5, f = 1.0, n = 0.0;
  for (int o = 0; o < 3; o++) {
    v += a * loopNoise(x * f, period * f, seed + float(o) * 31.0);
    n += a;
    a *= 0.5;
    f *= 2.0;
  }
  return v / n;
}

mat3 axisAngle(vec3 axis, float a) {
  float c = cos(a), s = sin(a), k = 1.0 - c;
  vec3 x = axis;
  return mat3(
    c + x.x * x.x * k,       x.y * x.x * k + x.z * s, x.z * x.x * k - x.y * s,
    x.x * x.y * k - x.z * s, c + x.y * x.y * k,       x.z * x.y * k + x.x * s,
    x.x * x.z * k + x.y * s, x.y * x.z * k - x.x * s, c + x.z * x.z * k);
}

mat4 lookAt(vec3 eye, vec3 target, vec3 up) {
  vec3 z = normalize(eye - target);
  vec3 x = normalize(cross(up, z));
  vec3 y = cross(z, x);
  return mat4(
    x.x, y.x, z.x, 0.0,
    x.y, y.y, z.y, 0.0,
    x.z, y.z, z.z, 0.0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1.0);
}

void main() {
  float x = uTime * uFreq;
  float P = floor(uLoop * uFreq + 0.5);
  vec3 offset = uPosAmp * vec3(loopFbm(x, P, uSeed), loopFbm(x, P, uSeed + 101.0), loopFbm(x, P, uSeed + 202.0));
  vec3 rot = radians(uRotAmp) * vec3(loopFbm(x, P, uSeed + 303.0), loopFbm(x, P, uSeed + 404.0), loopFbm(x, P, uSeed + 505.0));

  vec3 forward = normalize(uTarget - uEye);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 dir = axisAngle(right, rot.y) * (axisAngle(vec3(0.0, 1.0, 0.0), rot.x) * forward);  // yaw → pitch
  vec3 eye = uEye + offset;
  vec3 up = axisAngle(dir, rot.z) * vec3(0.0, 1.0, 0.0);                                  // roll
  mat4 view = lookAt(eye, eye + dir, up);

  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 viewPos = view * world;
  vDepth = -viewPos.z;
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 30.0, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
