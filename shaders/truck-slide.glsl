// 横移動(トラック)を頂点シェーダーで再現する(GLSL)
// 時間から横ずれ dx = -1.6 * cos(2π t / 6) を求め、視点と見る点を同じ量だけ横へ移す。
// 向きは変わらないので、手前の物ほど画面の中で大きくずれる視差だけが出る。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uAmplitude;     // @default 1.6
uniform float uFov;           // @default 42
uniform float uAspect;        // @default 1.6
uniform vec3 uBaseEye;        // @default 0,1.6,8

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

void main() {
  float x = mod(uTime, uLoop) / uLoop;
  float dx = -uAmplitude * cos(6.2831853 * x);
  vec3 eye = uBaseEye + vec3(dx, 0.0, 0.0);
  vec3 target = eye + vec3(0.0, 0.0, -12.0);   // 見る点も同じだけ移す(向きは固定)
  mat4 view = lookAt(eye, target, vec3(0.0, 1.0, 0.0));
  mat4 proj = perspective(radians(uFov), uAspect, 0.05, 100.0);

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
