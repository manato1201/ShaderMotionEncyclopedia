// しゃがみと起き上がりを頂点シェーダーで再現する(GLSL)
// インスタンス 15 個を関節(腰・胸・頭・膝・足首・肩・肘・手首)に置く。
// 膝は 2 ボーン IK で解き、足は床に固定される。デモでは使わないので検証は球の列で描く。
// @harness geometry=sphere radius=0.09 instances=15

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
varying vec3 vNormal;
varying float vJoint;
float crouchAmount(float t) {
  float x = mod(t, uLoop);
  if (x < 1.0) return 0.0;
  if (x < 2.2) { float u = (x - 1.0) / 1.2; return u * u * (3.0 - 2.0 * u); }
  if (x < 3.4) return 1.0;
  if (x < 4.6) { float u = (x - 3.4) / 1.2; return 1.0 - u * u * (3.0 - 2.0 * u); }
  return 0.0;
}
vec3 solveKnee(vec3 hip, vec3 ankle) {
  float L1 = 0.46;
  float L2 = 0.46;
  vec2 dxy = hip.xy - ankle.xy;
  float len = max(length(dxy), 1e-4);
  float d = clamp(len, 0.1, L1 + L2 - 1e-4);
  float a1 = (L1 * L1 - L2 * L2 + d * d) / (2.0 * d);
  float h = sqrt(max(L1 * L1 - a1 * a1, 0.0));
  vec2 u = dxy / len;
  return vec3(ankle.xy + u * a1 + vec2(u.y, -u.x) * h, hip.z);
}
void main() {
  float c = crouchAmount(uTime);
  vec3 hip = vec3(mix(0.0, -0.18, c), mix(0.92, 0.52, c), 0.0);
  float lean = mix(0.05, 0.58, c);
  vec3 chest = hip + vec3(sin(lean), cos(lean), 0.0) * 0.55;
  vec3 head = chest + vec3(sin(lean * 0.7), cos(lean * 0.7), 0.0) * 0.34;
  vec3 ankleL = vec3(0.02, 0.09, 0.15);
  vec3 ankleR = vec3(0.02, 0.09, -0.15);
  vec3 kneeL = solveKnee(hip + vec3(0.0, 0.0, 0.13), ankleL);
  vec3 kneeR = solveKnee(hip + vec3(0.0, 0.0, -0.13), ankleR);
  vec3 shL = chest + vec3(0.0, 0.0, 0.24);
  vec3 shR = chest + vec3(0.0, 0.0, -0.24);
  vec3 wrL = shL + vec3(mix(0.04, 0.46, c), mix(-0.62, -0.52, c), 0.05);
  vec3 wrR = shR + vec3(mix(0.04, 0.46, c), mix(-0.62, -0.52, c), -0.05);
  vec3 joints[15];
  joints[0] = hip; joints[1] = chest; joints[2] = head;
  joints[3] = hip + vec3(0.0, 0.0, 0.13); joints[4] = kneeL; joints[5] = ankleL;
  joints[6] = hip + vec3(0.0, 0.0, -0.13); joints[7] = kneeR; joints[8] = ankleR;
  joints[9] = shL; joints[10] = mix(shL, wrL, 0.5) + vec3(-0.06, -0.05, 0.07); joints[11] = wrL;
  joints[12] = shR; joints[13] = mix(shR, wrR, 0.5) + vec3(-0.06, -0.05, -0.07); joints[14] = wrR;
  int idx = int(gl_InstanceID);
  vec3 center = joints[idx];
  vJoint = float(idx) / 14.0;
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vJoint;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.20, 0.45, 0.75), vec3(1.0, 0.62, 0.25), vJoint);
  gl_FragColor = vec4(base * (0.25 + 0.85 * ndl), 1.0);
}
