// 移動するスポットライト(光源ごと横へ運ぶ)をフラグメントシェーダーで照らす(GLSL)
// 器具の位置を cos の往復で決め、円錐の内外と拡散で明るさを出す。環境光はごく弱くして、光の円へ目を集める。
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
uniform float uAmp;             // @default 2.2
uniform float uSpotY;           // @default 4.6
uniform float uSpotZ;           // @default 1.6
uniform float uInner;           // @default 10
uniform float uOuter;           // @default 16
uniform float uAmbient;         // @default 0.06

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float sx = uAmp * cos(6.2831853 * uTime / uLoop);
  vec3 spotPos = vec3(sx, uSpotY, uSpotZ);
  vec3 dir = normalize(vec3(sx, 0.6, -0.4) - spotPos);
  vec3 toP = normalize(vWorld - spotPos);
  float cone = smoothstep(cos(radians(uOuter)), cos(radians(uInner)), dot(toP, dir));
  float ndl = max(dot(n, -toP), 0.0);
  vec3 col = vec3(0.86, 0.83, 0.78) * (uAmbient + cone * ndl * 1.5) + vec3(0.10, 0.06, 0.02) * cone;
  gl_FragColor = vec4(col, 1.0);
}
