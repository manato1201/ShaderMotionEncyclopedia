// 重なりで奥行きを伝える動きを頂点シェーダーで再現する(GLSL)
// 横に並んだ箱の列を uTime の進みで中心へ寄せ、手前の箱が奥の箱を隠す重なりにする。
// 箱の横位置から奥行きを決める(左が手前、右が奥)ので、寄せるほど重なりが深くなる。
// 奥の箱ほど高く伸ばして上端がのぞくようにし、カメラは横にわずかに揺らす。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 6
uniform float uOverlapRatio;  // @default 0.15
uniform float uDepthPerX;     // @default 0.6667
uniform float uSwayAmp;       // @default 0.55
uniform float uFovDeg;        // @default 42
uniform float uAspect;        // @default 1.6
uniform float uHeightRatio;   // @default 2
uniform vec3 uEye;            // @default 0,1.7,7.2
uniform vec3 uTarget;         // @default 0,1.05,-0.2

varying vec3 vNormalW;
varying float vRank;          // 0 = 手前、1 = 奥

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

// 0 → 1 → 0(ループの 5〜40% で寄せて重ね、60〜95% で離す)
float gather(float t) {
  float x = mod(t, uLoop) / uLoop;
  return smoothstep(0.05, 0.4, x) * (1.0 - smoothstep(0.6, 0.95, x));
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 center = vec3(modelMatrix[3]);       // 箱の中心(列の横位置)
  vRank = clamp(center.x / 4.8 + 0.5, 0.0, 1.0);

  // 中心へ寄せる。箱そのものの幅は保ち、中心の横位置だけを縮める
  float compress = mix(1.0, uOverlapRatio, gather(uTime));
  float heightScale = mix(0.75, 0.75 * uHeightRatio, vRank);   // 奥ほど高く
  vec3 moved = vec3(
    center.x * compress + (world.x - center.x),
    world.y * heightScale,
    center.z - center.x * uDepthPerX + (world.z - center.z)); // 左が手前、右が奥

  // カメラの横揺れ(sin、ループの頭と尻で一致)
  float phase = mod(uTime, uLoop) / uLoop;
  vec3 eye = uEye + vec3(uSwayAmp * sin(phase * 6.2831853), 0.0, 0.0);
  mat4 view = lookAt(eye, uTarget, vec3(0.0, 1.0, 0.0));
  mat4 proj = perspective(radians(uFovDeg), uAspect, 0.05, 100.0);

  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = proj * view * vec4(moved, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vRank;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  // 手前だけ差し色、奥ほど暗くして重なりの境目を読めるようにする
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.89, 0.87, 0.84), smoothstep(0.0, 0.25, vRank));
  base *= 1.0 - 0.35 * vRank;
  vec3 col = base * (0.18 + 0.82 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
