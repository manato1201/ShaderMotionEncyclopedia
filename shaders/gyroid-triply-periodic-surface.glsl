// ジャイロイド格子(周期構造のブロック)(GLSL)
// ジャイロイド場 sinx·cosy+siny·cosz+sinz·cosx の等値面を箱の中で
// レイマーチングする。off は場を無視した中実の箱。
// uOn = 1 が技法側、0 が比較側(中身の詰まった塊)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uThreshold; // @default 0.25  等値面のしきい値
uniform float uScale; // @default 3.4  周期の細かさ
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float rot = ph * TAU;
  vec3 ro = vec3(sin(rot) * 3.6, 1.15, cos(rot) * 3.6);
  vec3 fwd = normalize(vec3(0.0, 0.15, 0.0) - ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 upv = cross(right, fwd);
  vec3 rd = normalize(fwd * 1.35 + right * (uv.x - 0.5) * 1.7 + upv * (uv.y - 0.5) * 1.05);
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 110; k++) {
    vec3 q = ro + rd * tHit;
    vec3 bq = abs(q) - vec3(1.08, 1.08, 1.08);
    float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    vec3 sp = q * uScale;
    float field = sin(sp.x) * cos(sp.y) + sin(sp.y) * cos(sp.z) + sin(sp.z) * cos(sp.x);
    float d = dBox;
    if (uOn > 0.5) d = max(dBox, (uThreshold - field) * 0.30);
    if (d < 0.002) { hit = 1.0; break; }
    tHit += max(d * 0.75, 0.006);
    if (tHit > 10.0) break;
  }
  vec3 col = mix(vec3(0.09, 0.11, 0.17), vec3(0.38, 0.48, 0.62), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    vec3 q = ro + rd * tHit;
    vec3 grad = vec3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      vec3 e = vec3(a == 0 ? 0.003 : 0.0, a == 1 ? 0.003 : 0.0, a == 2 ? 0.003 : 0.0);
      vec3 qp = q + e;
      vec3 bq = abs(qp) - vec3(1.08, 1.08, 1.08);
      float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      vec3 sp = qp * uScale;
      float field = sin(sp.x) * cos(sp.y) + sin(sp.y) * cos(sp.z) + sin(sp.z) * cos(sp.x);
      float d = dBox;
      if (uOn > 0.5) d = max(dBox, (uThreshold - field) * 0.30);
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    vec3 nrm = normalize(grad + vec3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(vec3(-0.45, 0.8, 0.55))), 0.0);
    float rim = pow(1.0 - abs(dot(nrm, rd)), 3.0);
    col = vec3(0.72, 0.76, 0.80) * (0.25 + 0.85 * ndl) + vec3(0.25, 0.55, 0.75) * rim * 0.6;
    value = clamp(1.0 - tHit / 8.0, 0.0, 1.0);
  }
  gl_FragColor = vec4(col, 1.0);
}
