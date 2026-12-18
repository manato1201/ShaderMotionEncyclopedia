// 等高線の地形図(マーチングスクエア)(GLSL)
// 高さ場の等値線を、勾配で割った距離推定で線として描く。
// 主曲線は5本ごとに太く。off は濃淡だけ。
// uOn = 1 が技法側、0 が比較側(濃淡だけの地形)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uInterval; // @default 0.18  等高線の間隔(m)
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float hC = 0.0;
  float hX = 0.0;
  float hY = 0.0;
  for (int tap = 0; tap < 3; tap++) {
    vec2 q = uv + vec2(tap == 1 ? 0.004 : 0.0, tap == 2 ? 0.004 : 0.0);
    float hh = 0.85 * exp(-pow(length(vec2((q.x - 0.32) * 1.5, q.y - 0.62)) * 2.6, 2.0))
             + 0.62 * exp(-pow(length(vec2((q.x - 0.72) * 1.5, q.y - 0.38)) * 3.1, 2.0))
             + 0.18 * sin(q.x * 9.0 + ph * TAU) * sin(q.y * 7.0);
    if (tap == 0) hC = hh;
    if (tap == 1) hX = hh;
    if (tap == 2) hY = hh;
  }
  vec2 grad = vec2(hX - hC, hY - hC) / 0.004;
  float gradLen = max(length(grad), 0.15);
  float level = hC / uInterval;
  float fracLevel = abs(fract(level) - 0.5);
  float distToLine = fracLevel * uInterval / gradLen;
  float lineMask = (1.0 - smoothstep(0.0025, 0.006, distToLine));
  float majorLevel = hC / (uInterval * 5.0);
  float distMajor = abs(fract(majorLevel) - 0.5) * uInterval * 5.0 / gradLen;
  float major = (1.0 - smoothstep(0.005, 0.011, distMajor));
  vec3 col = mix(vec3(0.35, 0.60, 0.38), vec3(0.85, 0.78, 0.55), clamp(hC * 1.1, 0.0, 1.0));
  col = mix(col, vec3(0.96, 0.94, 0.90), smoothstep(0.78, 0.92, hC));
  if (uOn > 0.5) {
    col = mix(col, vec3(0.35, 0.24, 0.14), lineMask * 0.75);
    col = mix(col, vec3(0.25, 0.16, 0.08), major * 0.9);
  }
  float value = clamp(hC, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
