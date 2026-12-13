// 逆光の上昇(影が縮んでいく)をフラグメントシェーダーで照らす(GLSL)
// 三角波で光の高さを往復させ、拡散と距離の減衰で逆光の明るさを出す。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform float uTime;        // 秒
uniform float uLoop;            // @default 8
uniform float uAmbient;         // @default 0.08

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float u = uTime / uLoop;
  float tri = 1.0 - abs(1.0 - 2.0 * (u - floor(u)));
  float h = 0.4 + 2.2 * tri;
  vec3 lampPos = vec3(0.0, h, -4.2);
  vec3 toP = vWorld - lampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.05 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float halo = exp(-(vWorld.x * vWorld.x + (vWorld.y - h) * (vWorld.y - h)) * 0.8);
  vec3 col = vec3(0.82, 0.8, 0.76) * uAmbient + vec3(1.0, 0.72, 0.42) * (ndl * att * 1.4 + halo * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
