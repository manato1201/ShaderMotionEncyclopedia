// 姿勢で止める(ホールド)を頂点シェーダーで動かす(GLSL)
// 主役の箱だけを時間の式で動かす例。デモでは使わないので、検証は最小の舞台(箱の列)で描く。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 6

varying vec3 vNormalW;
varying float vMask;

float poseAngle(float t) { float seg = floor(mod(t, uLoop) / 1.5); float local = mod(t, uLoop) - seg * 1.5; float a0 = seg < 0.5 ? -50.0 : seg < 1.5 ? 10.0 : seg < 2.5 ? 55.0 : -15.0; float a1 = seg < 0.5 ? 10.0 : seg < 1.5 ? 55.0 : seg < 2.5 ? -15.0 : -50.0; float u = local < 1.0 ? 0.0 : smoothstep(1.0, 1.5, local); return radians(mix(a0, a1, u)); }

void main() {
  vec3 pos = position;
  // 主役の箱(|x|<0.31, 0<y<1.61, |z|<0.31)だけを動かし、柱と床は止める
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float ang = -poseAngle(uTime) * mask; float c = cos(ang); float s = sin(ang); pos.xy = mat2(c, s, -s, c) * pos.xy;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vMask = mask;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vMask;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.57, 0.60), vec3(1.0, 0.69, 0.34), vMask);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
