// 爆発の破片(放射と落下)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 破片は放射状の初速と重力で放物運動する。向きと初速は番号のハッシュで決める。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.13 instances=42

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 5
uniform float uCount; // @default 42
uniform float uGravity; // @default 4.9

varying vec3 vNormalW;
varying float vFrac;

float hash(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453);
}

vec3 centerOf(float i, float t) {
  float x = mod(t, uLoop);
  float tau = clamp(x - 1.2, 0.0, 3.0);
  float theta = hash(i * 3.0 + 1.0) * 6.2831853;
  float up = 0.25 + hash(i * 3.0 + 2.0) * 0.95;
  float flatAmt = sqrt(max(1.0 - min(up, 1.0) * min(up, 1.0), 0.05));
  float speed = 1.2 + hash(i * 3.0 + 3.0) * 1.4;
  vec3 v = vec3(cos(theta) * flatAmt, up, sin(theta) * flatAmt) * speed;
  float land = (v.y + sqrt(v.y * v.y + 2.0 * uGravity * 0.78)) / uGravity;
  float tt = min(tau, land);
  vec3 origin = vec3(cos(theta) * flatAmt, up, sin(theta) * flatAmt) * 0.14;
  vec3 p = origin + v * tt;
  p.y = max(0.85 + origin.y + v.y * tt - 0.5 * uGravity * tt * tt, 0.1);
  float back = smoothstep(4.2, 5.0, x);
  return mix(p, vec3(origin.x, 0.85 + origin.y, origin.z), back);
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.44, 0.38), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
