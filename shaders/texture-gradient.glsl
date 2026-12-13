// きめの勾配を頂点シェーダーで再現する(GLSL)
// 目の高さ 1.7 のカメラが Z 7 → 3 を往復し、奥(-Z)を見る。市松はワールド座標の xz から
// 1.0m 升目で決めるので、画面の上では遠い升目ほど細かく詰まって見える。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uAspect;        // @default 1.6

varying vec3 vWorldPos;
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

// 0 → 1 → 0(ループの前半で進み、後半で戻る。smoothstep)
float progress(float t) {
  float x = mod(t, uLoop);
  float halfLoop = uLoop * 0.5;
  float v = x < halfLoop ? x / halfLoop : (uLoop - x) / halfLoop;
  return v * v * (3.0 - 2.0 * v);
}

void main() {
  float z = mix(7.0, 3.0, progress(uTime));
  vec3 eye = vec3(0.0, 1.7, z);
  vec3 target = vec3(0.0, 1.2, z - 12.0);
  mat4 view = lookAt(eye, target, vec3(0.0, 1.0, 0.0));
  mat4 proj = perspective(radians(55.0), uAspect, 0.05, 100.0);

  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 viewPos = view * world;
  vDepth = -viewPos.z;
  gl_Position = proj * viewPos;
}

//== fragment ==
varying vec3 vWorldPos;
varying vec3 vNormalW;
varying float vDepth;

void main() {
  // ワールド座標の xz で 1.0m 升目の市松を決める
  float parity = mod(floor(vWorldPos.x) + floor(vWorldPos.z), 2.0);
  vec3 base = mix(vec3(0.16, 0.17, 0.20), vec3(0.89, 0.87, 0.84), parity);
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = base * (0.35 + 0.65 * ndl);
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 40.0, 0.0, 1.0));   // 遠いほど暗く
  gl_FragColor = vec4(col, 1.0);
}
