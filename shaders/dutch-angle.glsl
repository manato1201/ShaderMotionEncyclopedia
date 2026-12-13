// 傾けた画面(ダッチアングル)を頂点シェーダーで再現する(GLSL)
// カメラの位置と見る点は固定し、up ベクトルを視線の軸まわりに ±18° 回してから
// ビュー行列を組む。位置も中心も変わらないのに、水平線だけが画面の中で傾く。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uMaxRollDeg;    // @default 18
uniform float uFovDeg;        // @default 42
uniform float uAspect;        // @default 1.6
uniform vec3 uEye;            // @default 0,1.8,7
uniform vec3 uTarget;         // @default 0,1.2,0

varying vec3 vNormalW;
varying float vDepth;

mat4 perspective(float fovy, float aspect, float near, float far) {
  float f = 1.0 / tan(fovy * 0.5);
  return mat4(
    f / aspect, 0.0, 0.0, 0.0,
    0.0, f, 0.0, 0.0,
    0.0, 0.0, (far + near) / (near - far), -1.0,
    0.0, 0.0, 2.0 * far * near / (near - far), 0.0);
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

// ベクトル v を軸 axis(長さ 1)のまわりに angle ラジアン回す(ロドリゲスの公式)
vec3 rotateAround(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  float roll = radians(uMaxRollDeg) * sin(6.2831853 * uTime / uLoop);
  vec3 forward = normalize(uTarget - uEye);
  vec3 up = rotateAround(vec3(0.0, 1.0, 0.0), forward, roll);
  mat4 view = lookAt(uEye, uTarget, up);
  mat4 proj = perspective(radians(uFovDeg), uAspect, 0.05, 100.0);

  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 viewPos = view * world;
  vDepth = -viewPos.z;
  gl_Position = proj * viewPos;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 30.0, 0.0, 1.0));   // 遠いほど暗く
  gl_FragColor = vec4(col, 1.0);
}
