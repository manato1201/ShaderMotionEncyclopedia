// すりガラスのぼけた透過(GLSL)
// 微小面の傾き分布(WalterのGGX型)から屈折方向のばらつきを標本化し、
// 向こうの景色を平均してぼかす。粗さで広がりが変わる。
// uOn = 1 が技法側、0 が比較側(透明で向こうがはっきり見える)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uRoughness; // @default 0.65  粗さ(0.45〜0.85)
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float rough = mix(0.45, 0.85, 1.0 - abs(1.0 - 2.0 * ph)) * (uRoughness / 0.65);
  vec3 accum = vec3(0.0, 0.0, 0.0);
  for (int k = 0; k < 16; k++) {
    float xi1 = (float(k) + 0.5) / 16.0;
    float xi2 = fract(float(k) * 0.6180339887);
    float slope = rough * sqrt(xi1 / max(1.0 - xi1, 0.001));
    slope = min(slope, 2.2);
    float ang = xi2 * TAU;
    vec2 offset = vec2(cos(ang), sin(ang)) * slope * 0.045;
    if (uOn < 0.5) offset = vec2(0.0, 0.0);
    vec2 q = uv + offset;
    vec3 scene = mix(vec3(0.45, 0.68, 0.92), vec3(0.85, 0.92, 0.98), q.y);
    float ridge = 0.52 + 0.15 * sin(q.x * 7.0 + 1.0);
    if (q.y < ridge) scene = mix(vec3(0.22, 0.45, 0.30), vec3(0.50, 0.68, 0.40), q.y);
    float sunD = length(vec2((q.x - 0.72) * 1.5, q.y - 0.80));
    if (sunD < 0.085) scene = vec3(1.0, 0.88, 0.55);
    float trunk = abs(q.x - 0.30) < 0.018 && q.y < 0.62 ? 1.0 : 0.0;
    if (trunk > 0.5) scene = vec3(0.35, 0.24, 0.16);
    float crown = length(vec2((q.x - 0.30) * 1.5, q.y - 0.68)) < 0.14 ? 1.0 : 0.0;
    if (crown > 0.5) scene = vec3(0.18, 0.48, 0.26);
    accum += scene;
  }
  vec3 col = accum / 16.0;
  float frame = (1.0 - smoothstep(0.006, 0.015, abs(max(abs(uv.x - 0.5), abs(uv.y - 0.5)) - 0.48)));
  col = mix(col, vec3(0.25, 0.22, 0.20), frame);
  float value = rough;
  gl_FragColor = vec4(col, 1.0);
}
