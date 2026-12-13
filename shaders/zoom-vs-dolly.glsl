// ズームとドリーの違いを頂点シェーダーで再現する(GLSL)
// 被写体の倍率 m を共通の物差しにする。uMode = 1 はドリー(画角固定・距離を m で割る)、
// uMode = 0 はズーム(距離固定・tan(画角 / 2) を m で割る)。被写体はどちらもちょうど m 倍になる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uMode;          // @default 1
uniform float uFovDeg;        // @default 46
uniform float uFrameHeight;   // @default 3.0
uniform float uMagnification; // @default 1.7
uniform float uAspect;        // @default 1.6
uniform vec3 uSubject;        // @default 0,0.8,0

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

// 0 → 1 → 0(ループの 10〜50% で寄り、60〜100% で戻る)
float progress(float t) {
  float x = mod(t, uLoop) / uLoop;
  return smoothstep(0.1, 0.5, x) * (1.0 - smoothstep(0.6, 1.0, x));
}

void main() {
  float m = pow(uMagnification, progress(uTime));          // 被写体の倍率(両モード共通)
  float tanHalf0 = tan(radians(uFovDeg) * 0.5);
  float d0 = uFrameHeight / (2.0 * tanHalf0);              // 始まりの距離
  // ドリーは距離を、ズームは tan(画角 / 2) を m で割る
  float d = mix(d0, d0 / m, uMode);
  float tanHalf = mix(tanHalf0 / m, tanHalf0, uMode);
  float fov = 2.0 * atan(tanHalf);
  vec3 eye = uSubject + vec3(0.0, 0.0, d);
  mat4 view = lookAt(eye, uSubject, vec3(0.0, 1.0, 0.0));
  mat4 proj = perspective(fov, uAspect, 0.05, 100.0);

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
