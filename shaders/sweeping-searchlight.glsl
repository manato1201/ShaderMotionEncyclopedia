// サーチライトの首振り(光の柱が空を掃く)をフラグメントシェーダーで照らす(GLSL)
// 首振りの角度から的を決め、細い円錐と拡散で明るさを出す。光の柱そのものは描かず、照らされた所だけを出す。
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
uniform float uLoop;            // @default 10
uniform float uAmpDeg;          // @default 50
uniform vec3 uSpotPos;          // @default 0,3.1,-3.6
uniform float uReach;           // @default 4.2
uniform float uInner;           // @default 5
uniform float uOuter;           // @default 9
uniform float uAmbient;         // @default 0.06

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float az = radians(uAmpDeg) * cos(6.2831853 * uTime / uLoop);
  vec3 target = vec3(uReach * sin(az), 0.4, 1.2);
  vec3 dir = normalize(target - uSpotPos);
  vec3 toP = normalize(vWorld - uSpotPos);
  float cone = smoothstep(cos(radians(uOuter)), cos(radians(uInner)), dot(toP, dir));
  float ndl = max(dot(n, -toP), 0.0);
  vec3 col = vec3(0.84, 0.86, 0.88) * (uAmbient + cone * ndl * 1.6) + vec3(0.05, 0.06, 0.08) * cone;
  gl_FragColor = vec4(col, 1.0);
}
