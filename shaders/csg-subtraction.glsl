// 差集合で彫り込む(CSG)(GLSL)
// 箱の距離場から円筒と球の距離場を max(d, -tool) で引く差集合を
// レイマーチングで描く。off は引かず、道具の体積を色で示すだけ。
// uOn = 1 が技法側、0 が比較側(道具が通り過ぎるだけ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uToolRadius; // @default 0.34  円筒の道具の半径
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 ro = vec3(sin(ph * TAU) * 0.55, 0.65, 3.5);
  vec3 rd = normalize(vec3((uv.x - 0.5) * 1.7, (uv.y - 0.5) * 1.05 - 0.12, -1.3));
  vec3 sphC = vec3(mix(-1.7, 0.55, smoothstep(0.05, 0.55, ph)) + smoothstep(0.8, 1.0, ph) * 1.2, 0.42, 0.25);
  float tHit = 0.0;
  float hit = 0.0;
  float toolIn = 0.0;
  for (int k = 0; k < 80; k++) {
    vec3 q = ro + rd * tHit;
    vec3 bq = abs(q) - vec3(0.88, 0.66, 0.66);
    float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    float dCyl = length(vec2(q.y, q.z) - vec2(0.05, 0.0)) - uToolRadius;
    float dSph = length(q - sphC) - 0.42;
    float d = dBox;
    if (uOn > 0.5) d = max(d, max(-dCyl, -dSph));
    if (d < 0.0015) { hit = 1.0; toolIn = (dCyl < 0.0 || dSph < 0.0) ? 1.0 : 0.0; break; }
    tHit += max(d * 0.85, 0.004);
    if (tHit > 9.0) break;
  }
  vec3 col = mix(vec3(0.12, 0.15, 0.22), vec3(0.45, 0.58, 0.72), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    vec3 q = ro + rd * tHit;
    vec3 grad = vec3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      vec3 e = vec3(a == 0 ? 0.002 : 0.0, a == 1 ? 0.002 : 0.0, a == 2 ? 0.002 : 0.0);
      vec3 qp = q + e;
      vec3 bq = abs(qp) - vec3(0.88, 0.66, 0.66);
      float dBox = length(max(bq, vec3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      float dCyl = length(vec2(qp.y, qp.z) - vec2(0.05, 0.0)) - uToolRadius;
      float dSph = length(qp - sphC) - 0.42;
      float d = dBox;
      if (uOn > 0.5) d = max(d, max(-dCyl, -dSph));
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    vec3 nrm = normalize(grad + vec3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(vec3(-0.45, 0.8, 0.55))), 0.0);
    vec3 stone = vec3(0.62, 0.58, 0.52) * (0.92 + 0.08 * sin(q.x * 22.0 + q.y * 17.0));
    col = stone * (0.28 + 0.85 * ndl);
    if (uOn < 0.5 && toolIn > 0.5) col = mix(col, vec3(0.90, 0.45, 0.20), 0.55);
    value = clamp(1.0 - tHit / 7.0, 0.0, 1.0);
  }
  gl_FragColor = vec4(col, 1.0);
}
