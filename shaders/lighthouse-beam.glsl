// 灯台の回る光をシェーダーで再現する(GLSL)
// 光の束の角度は θ = 2πt/8。場所の角度 atan(z, x) との差が小さい所だけ明るくする。
// 明るさは pow(max(cos(差), 0), 18) で、束が正面を向いた一瞬だけ 1 になる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す。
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
uniform float uTime;         // 秒
uniform float uLoop;         // @default 8
uniform float uOn;           // @default 1
uniform float uFixedAngle;   // @default -0.7
uniform float uSharpness;    // @default 18

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  // 束の角度。off(uOn=0)は固定の -0.7rad
  float rotating = 6.2831853 * mod(uTime, uLoop) / uLoop;
  float beam = mix(uFixedAngle, rotating, step(0.5, uOn));
  // この場所が灯台から見てどの方向にあるか
  float here = atan(vWorld.z, vWorld.x);
  float diff = here - beam;
  float pass = pow(max(cos(diff), 0.0), uSharpness);
  // 灯台から遠いほど束は弱くなる
  float r = length(vWorld.xz);
  float falloff = 1.0 / (1.0 + 0.08 * r * r);
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.85, 0.82, 0.78);
  vec3 col = base * (0.12 + 0.35 * ndl)
           + vec3(1.0, 0.69, 0.34) * pass * falloff * 1.8;
  gl_FragColor = vec4(col, 1.0);
}
