// スミアフレーム(GLSL / インスタンス描画)
// スミアの扇の上の点 32 個を頂点シェーダーで置く。剣の角度カーブと
// 角速度から決まる扇の範囲・濃さは Three.js 版と同じ計算。
// @harness geometry=sphere radius=0.10 instances=32

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vOpacity;
const float DEG = 0.01745329252;

float swingAngle(float lt2) {
  if (lt2 < 0.7) return 150.0 + 12.0 * smoothstep(0.0, 0.7, lt2);
  if (lt2 < 0.88) {
    float u = (lt2 - 0.7) / 0.18;
    return 162.0 + (-202.0) * (u * u * (3.0 - 2.0 * u));
  }
  if (lt2 < 1.3) return -40.0 + 6.0 * smoothstep(0.88, 1.3, lt2);
  float u = (lt2 - 1.3) / 0.7;
  return -34.0 + 184.0 * smoothstep(0.0, 1.0, u);
}

float bladeAngle(float t) {
  float lt = fract(t / uLoop) * uLoop;
  return swingAngle(mod(lt, 2.0));
}

void main() {
  float i = float(gl_InstanceID);
  float eps = 0.008;
  float angVel = (bladeAngle(uTime + eps) - bladeAngle(uTime - eps)) / (2.0 * eps);
  float angle = bladeAngle(uTime);
  float back = bladeAngle(uTime - 0.09);
  float fromDeg = max(angle, back);
  float toDeg = min(angle, back);
  // 扇の上: 角度方向 8 × 半径方向 4
  float ai = mod(i, 8.0) / 7.0;
  float ri = floor(i / 8.0) / 3.0;
  float a = mix(fromDeg, toDeg, ai) * DEG;
  float r = mix(0.25, 1.42, ri);
  vec3 center = vec3(-0.35 + cos(a) * r, 1.62 + sin(a) * r, -0.3);
  float opacity = uOn * clamp(abs(angVel) / 1600.0, 0.0, 1.0) * 0.55;
  center.z -= (1.0 - step(0.01, opacity)) * 2.0;   // スミアがない間は隠す
  vOpacity = opacity;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vOpacity;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.65, 0.85, 1.0);
  gl_FragColor = vec4(base * (0.4 + 0.8 * ndl), 1.0);
}
