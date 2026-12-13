// 魚眼レンズ(180° 近い視野と丸い歪み)を頂点シェーダーで再現する(GLSL)
// カメラの位置・見る点・画角を uniform の時間から求め、ビュー行列と射影行列をシェーダーの中で組み立てる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す(カメラの行列は使わない)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uAspect;        // @default 1.6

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

// 0 → 1 → 0(ループの 8〜46% で動き、58〜96% で戻る)
float progress(float t) {
  float x = mod(t, uLoop) / uLoop;
  return smoothstep(0.08, 0.46, x) * (1.0 - smoothstep(0.58, 0.96, x));
}

void main() {
  float u = progress(uTime);
  float ang = 6.2831853 * fract(uTime / uLoop);
  vec3 upVec = vec3(0.0, 1.0, 0.0);
  vec3 eye = vec3(0.0, 1.35, mix(2.6, 1.55, u));
  vec3 target = vec3(0.0, 1.15, -0.4);
  float fovDeg = mix(70.0, 112.0, u);
  mat4 view = lookAt(eye, target, upVec);
  mat4 proj = perspective(radians(fovDeg), uAspect, 0.05, 100.0);

  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 viewPos = view * world;
  vDepth = -viewPos.z;
  gl_Position = proj * viewPos;
  // 魚眼の歪み: 画面の端ほど中心へ圧縮する(半径の二乗に比例)
  vec2 ndc = gl_Position.xy / gl_Position.w;
  float r2 = dot(ndc, ndc);
  ndc *= 1.0 - 0.20 * u * min(r2, 1.6);
  gl_Position.xy = ndc * gl_Position.w;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.85, 0.82, 0.78), vec3(0.60, 0.55, 1.0), 0.35);
  vec3 col = base * (0.15 + 0.85 * ndl);
  col = mix(col, vec3(0.06, 0.07, 0.08), clamp(vDepth / 30.0, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
