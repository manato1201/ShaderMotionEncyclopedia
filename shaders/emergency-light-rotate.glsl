// 回転灯(警報の光が壁を巡る)をフラグメントシェーダーで照らす(GLSL)
// 回転する光の束の方向から円錐を出し、弱い副光束を反対側に重ねる。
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
uniform float uLoop;            // @default 6
uniform vec3 uBeaconPos;        // @default 0,2.3,-1.4
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float az = 6.2831853 * uTime / uLoop;
  vec3 dirMain = normalize(vec3(sin(az), -0.35, cos(az)));
  vec3 dirSub = normalize(vec3(-sin(az), -0.35, -cos(az)));
  vec3 toP = normalize(vWorld - uBeaconPos);
  float coneMain = smoothstep(cos(radians(26.0)), cos(radians(14.0)), dot(toP, dirMain));
  float coneSub = smoothstep(cos(radians(26.0)), cos(radians(14.0)), dot(toP, dirSub));
  float ndl = max(dot(n, -toP), 0.0);
  float beam = coneMain + 0.35 * coneSub;
  vec3 col = vec3(0.82, 0.8, 0.77) * (uAmbient + 0.12 * ndl) + vec3(1.0, 0.16, 0.1) * beam * (0.3 + 0.7 * ndl) * 1.6;
  gl_FragColor = vec4(col, 1.0);
}
