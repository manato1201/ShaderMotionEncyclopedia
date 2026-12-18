// モーションキャプチャのマーカー位置を頂点シェーダーで再現する(GLSL)
// インスタンス 15 個を関節のマーカーに置く。演技は膝上げと腕振り(2 周期/ループ)。
// @harness geometry=sphere radius=0.07 instances=15

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 4
varying vec3 vNormal;
varying float vJoint;
const float TAU = 6.28318530718;
void main() {

  float a = mod(uTime, uLoop) / uLoop * TAU * 2.0;
  float bob = abs(sin(a)) * 0.07;
  vec3 hip = vec3(0.0, 0.94 + bob, 0.0);
  vec3 chest = vec3(sin(a) * 0.05, 1.46 + bob, 0.0);
  vec3 head = vec3(sin(a) * 0.07, 1.78 + bob, 0.0);
  float liftL = pow(max(sin(a), 0.0), 1.5);
  float liftR = pow(max(-sin(a), 0.0), 1.5);
  vec3 joints[15];
  joints[0] = hip; joints[1] = chest; joints[2] = head;
  joints[3] = hip + vec3(0.0, 0.0, 0.13);
  joints[4] = vec3(0.10 + liftL * 0.38, 0.52 + liftL * 0.34 + bob * 0.4, 0.16);
  joints[5] = vec3(0.02 + liftL * 0.30, 0.09 + liftL * 0.42, 0.17);
  joints[6] = hip + vec3(0.0, 0.0, -0.13);
  joints[7] = vec3(0.10 + liftR * 0.38, 0.52 + liftR * 0.34 + bob * 0.4, -0.16);
  joints[8] = vec3(0.02 + liftR * 0.30, 0.09 + liftR * 0.42, -0.17);
  float swL = -sin(a);
  float swR = sin(a);
  joints[9] = chest + vec3(0.0, 0.0, 0.24);
  joints[10] = joints[9] + vec3(swL * 0.30, -0.28 + abs(swL) * 0.10, 0.10);
  joints[11] = joints[10] + vec3(swL * 0.34, -0.22 + abs(swL) * 0.22, 0.06);
  joints[12] = chest + vec3(0.0, 0.0, -0.24);
  joints[13] = joints[12] + vec3(swR * 0.30, -0.28 + abs(swR) * 0.10, -0.10);
  joints[14] = joints[13] + vec3(swR * 0.34, -0.22 + abs(swR) * 0.22, -0.06);

  int idx = int(gl_InstanceID);
  vJoint = float(idx) / 14.0;
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(joints[idx] + position, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vJoint;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.95), vec3(0.30, 0.90, 0.85), vJoint);
  gl_FragColor = vec4(base * (0.35 + 0.75 * ndl), 1.0);
}
