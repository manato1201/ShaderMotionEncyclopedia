// クレーンで見せる動きを頂点シェーダーで再現する(GLSL)
// 時間から進み具合 u を求め、カメラの位置(低い所 → 高い所)と見る点(手前 → 奥)を同時に補間して、
// ビュー行列と射影行列をシェーダーの中で組む。高さと俯角が一緒に変わるのが芯。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uFov;           // @default 42
uniform float uAspect;        // @default 1.6
uniform vec3 uFrom;           // @default 0,1.05,4.4
uniform vec3 uTo;             // @default 0,5.4,4.8
uniform vec3 uLookFrom;       // @default 0,1.2,1.6
uniform vec3 uLookTo;         // @default 0,0.9,-0.6

varying vec3 vNormalW;
varying float vHeight;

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

float inOutCubic(float x) {
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

// 8 秒のループ: 0.8s 待つ → 3s で上がる → 1s 待つ → 3s で下がる
float progress(float t) {
  float x = mod(t, 8.0);
  if (x < 4.8) return inOutCubic(clamp((x - 0.8) / 3.0, 0.0, 1.0));
  return 1.0 - inOutCubic(clamp((x - 4.8) / 3.0, 0.0, 1.0));
}

void main() {
  float u = progress(uTime);
  vec3 eye = mix(uFrom, uTo, u);
  vec3 look = mix(uLookFrom, uLookTo, u);
  mat4 view = lookAt(eye, look, vec3(0.0, 1.0, 0.0));
  mat4 proj = perspective(radians(uFov), uAspect, 0.05, 100.0);

  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vHeight = world.y;
  gl_Position = proj * view * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vHeight;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
  col *= 0.75 + 0.25 * clamp(vHeight / 3.0, 0.0, 1.0);   // 高い所ほど少し明るく(上から見下ろす感じ)
  gl_FragColor = vec4(col, 1.0);
}
