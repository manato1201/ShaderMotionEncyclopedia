// リムライトの周回(輪郭の光が移る)をフラグメントシェーダーで照らす(GLSL)
// 視線と法線のなす角で輪郭を出し、後ろを振れる光の方位で偏りを付ける。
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
uniform float uSwing;           // @default 1.1
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float az = 3.1415927 + uSwing * cos(6.2831853 * uTime / uLoop);
  vec3 lampPos = vec3(3.2 * sin(az), 1.9, 3.2 * cos(az));
  vec3 viewDir = normalize(vec3(-vWorld.x, 1.4 - vWorld.y, 6.0 - vWorld.z));
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  vec3 toP = vWorld - lampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.1 * dist * dist);
  float back = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  vec3 col = vec3(0.8, 0.79, 0.76) * uAmbient + vec3(0.62, 0.85, 1.0) * rim * (0.25 + 0.75 * back) * att * 2.2;
  gl_FragColor = vec4(col, 1.0);
}
