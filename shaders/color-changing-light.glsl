// 色が巡る照明(色相を回す)をフラグメントシェーダーで照らす(GLSL)
// 余弦のパレットで光の色を巡らせ、拡散と距離の減衰で白い面を染める。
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
uniform vec3 uLampPos;          // @default 0,3.2,1.8
uniform float uAmbient;         // @default 0.08

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float hue = uTime / uLoop;
  vec3 tint = 0.5 + 0.5 * cos(6.2831853 * vec3(hue, hue + 0.33, hue + 0.67));
  vec3 toP = vWorld - uLampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.12 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  vec3 col = vec3(0.88, 0.87, 0.85) * uAmbient + tint * (0.25 + 0.75 * ndl) * att * 1.5;
  gl_FragColor = vec4(col, 1.0);
}
