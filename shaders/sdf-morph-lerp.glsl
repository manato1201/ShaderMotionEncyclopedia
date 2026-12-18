// 距離場モーフ(溶け合う形)(GLSL)
// 球・トーラス・立方体の符号付き距離場を補間しレイマーチングする。
// 中間で膨らみ・くびれが生まれる。off は補間せず主役を入れ替える。
// uOn = 1 が技法側、0 が比較側(形が重なって切り替わる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uBlend; // @default 1  モーフの進み具合の倍率
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 ro = vec3(sin(ph * TAU) * 0.7, 0.55, 3.4);
  vec3 rd = normalize(vec3((uv.x - 0.5) * 1.7, (uv.y - 0.5) * 1.05, -1.3));
  float seg = ph * 3.0;
  float kk = fract(seg);
  kk = kk * kk * (3.0 - 2.0 * kk) * uBlend;
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 80; k++) {
    vec3 q = ro + rd * tHit;
    float dSphere = length(q) - 0.85;
    vec2 tq = vec2(length(vec2(q.x, q.z)) - 0.72, q.y);
    float dTorus = length(tq) - 0.34;
    vec3 bq = abs(q) - vec3(0.68, 0.68, 0.68);
    float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    float dA = seg < 1.0 ? dSphere : (seg < 2.0 ? dTorus : dBox);
    float dB = seg < 1.0 ? dTorus : (seg < 2.0 ? dBox : dSphere);
    float d = uOn > 0.5 ? mix(dA, dB, kk) : (kk < 0.5 ? dA : dB);
    if (d < 0.0015) { hit = 1.0; break; }
    tHit += max(d * 0.85, 0.004);
    if (tHit > 9.0) break;
  }
  vec3 col = mix(vec3(0.10, 0.12, 0.20), vec3(0.35, 0.45, 0.62), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    vec3 q = ro + rd * tHit;
    vec3 grad = vec3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      vec3 e = vec3(a == 0 ? 0.002 : 0.0, a == 1 ? 0.002 : 0.0, a == 2 ? 0.002 : 0.0);
      vec3 qp = q + e;
      float dSphere = length(qp) - 0.85;
      vec2 tq = vec2(length(vec2(qp.x, qp.z)) - 0.72, qp.y);
      float dTorus = length(tq) - 0.34;
      vec3 bq = abs(qp) - vec3(0.68, 0.68, 0.68);
      float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      float dA = seg < 1.0 ? dSphere : (seg < 2.0 ? dTorus : dBox);
      float dB = seg < 1.0 ? dTorus : (seg < 2.0 ? dBox : dSphere);
      float d = uOn > 0.5 ? mix(dA, dB, kk) : (kk < 0.5 ? dA : dB);
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    vec3 nrm = normalize(grad + vec3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(vec3(-0.45, 0.8, 0.55))), 0.0);
    col = vec3(0.85, 0.50, 0.35) * (0.25 + 0.9 * ndl);
    value = clamp(1.0 - tHit / 7.0, 0.0, 1.0);
  }
  gl_FragColor = vec4(col, 1.0);
}
