// 鋭い稜線の陰影(硬いエッジ)(GLSL)
// 八面体の距離場を描き、面法線(稜線で不連続)と滑らかな法線を比べる。
// 頂点複製で法線を分けることが硬いエッジの芯。
// uOn = 1 が技法側、0 が比較側(全体が滑らかで柔らかく見える)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uRadius; // @default 1.05  八面体の半径
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float rot = ph * TAU;
  vec3 ro = vec3(sin(rot) * 3.4, 1.0, cos(rot) * 3.4);
  vec3 fwd = normalize(vec3(0.0, 0.1, 0.0) - ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 upv = cross(right, fwd);
  vec3 rd = normalize(fwd * 1.35 + right * (uv.x - 0.5) * 1.7 + upv * (uv.y - 0.5) * 1.05);
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 90; k++) {
    vec3 q = ro + rd * tHit;
    float d = (abs(q.x) + abs(q.y - 0.1) + abs(q.z) - uRadius) * 0.57735027;
    if (d < 0.0015) { hit = 1.0; break; }
    tHit += max(d * 0.9, 0.004);
    if (tHit > 10.0) break;
  }
  vec3 col = mix(vec3(0.10, 0.12, 0.18), vec3(0.40, 0.50, 0.65), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    vec3 q = ro + rd * tHit;
    vec3 faceN = normalize(vec3(sign(q.x), sign(q.y - 0.1), sign(q.z)));
    vec3 smoothN = normalize(vec3(q.x, q.y - 0.1, q.z));
    vec3 nrm = uOn > 0.5 ? faceN : smoothN;
    vec3 lightDir = normalize(vec3(-0.45, 0.8, 0.55));
    float ndl = max(dot(nrm, lightDir), 0.0);
    vec3 hv = normalize(lightDir - rd);
    float spec = pow(max(dot(nrm, hv), 0.0), 60.0);
    col = vec3(0.30, 0.55, 0.85) * (0.22 + 0.85 * ndl) + vec3(1.0, 1.0, 1.0) * spec * 0.8;
    value = ndl;
  }
  gl_FragColor = vec4(col, 1.0);
}
