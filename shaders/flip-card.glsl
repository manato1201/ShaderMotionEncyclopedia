// カードの裏返しを頂点シェーダーで再現する(GLSL)
// 箱の列を縦軸のまわりに回し、半回転ごとに色を入れ替える。90° で細くなるのが要点。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;
uniform float uLoop;   // @default 6
varying vec3 vNormalW;
varying float vFace;
float progress(float t) {
  float x = mod(t, uLoop);
  return x < 3.0 ? smoothstep(1.8, 3.0, x) : 1.0 + smoothstep(4.8, 6.0, x);
}
void main() {
  float u = progress(uTime);
  float a = 3.14159265 * u;
  float c = cos(a);
  float s = sin(a);
  vec4 world = modelMatrix * vec4(position, 1.0);
  // rotation.y = a と同じ向き(x' = c·x + s·z、z' = -s·x + c·z)
  world.xz = mat2(c, -s, s, c) * world.xz;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vNormalW = vec3(mat2(c, -s, s, c) * n.xz, n.y).xzy;
  vFace = step(0.5, fract(u * 0.5 + 0.25));
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vFace;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.25, 0.85, 0.78), vFace);
  gl_FragColor = vec4(base * (0.25 + 0.75 * ndl), 1.0);
}
