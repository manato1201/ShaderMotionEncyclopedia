// ドリーズームを頂点シェーダーで再現する(GLSL)
// カメラの画角と距離を uniform の時間から求め、ビュー行列と射影行列をシェーダーの中で組み立てる。
// 距離は d = H / (2 · tan(画角 / 2))。H(被写体の位置で画面の縦に収める高さ)が一定なので、被写体の大きさは変わらない。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uFovFrom;       // @default 58
uniform float uFovTo;         // @default 16
uniform float uFrameHeight;   // @default 2.3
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
  float fov = radians(mix(uFovFrom, uFovTo, progress(uTime)));
  float d = uFrameHeight / (2.0 * tan(fov * 0.5));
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
