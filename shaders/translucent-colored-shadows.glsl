// 色ガラスの色付き影(ステンドグラス)(GLSL)
// 色ガラスの透過色を光の方向へ床へ投影する。影の色はガラスの色×
// 透過率で決まる。off は透過を考えない黒い影。
// uOn = 1 が技法側、0 が比較側(黒い影だけ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uTransmittance; // @default 0.82  ガラスの透過率
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = uv;
  float sunShift = 0.16 + 0.10 * sin(ph * TAU);
  vec3 col = mix(vec3(0.62, 0.58, 0.52), vec3(0.78, 0.74, 0.68), uv.y);
  float tile = smoothstep(0.48, 0.50, max(abs(fract(p.x * 6.0) - 0.5), abs(fract(p.y * 4.0) - 0.5)));
  col *= 1.0 - tile * 0.18;
  vec3 paneCols[6];
  paneCols[0] = vec3(0.85, 0.20, 0.25);
  paneCols[1] = vec3(0.95, 0.60, 0.15);
  paneCols[2] = vec3(0.95, 0.85, 0.25);
  paneCols[3] = vec3(0.25, 0.75, 0.40);
  paneCols[4] = vec3(0.20, 0.45, 0.90);
  paneCols[5] = vec3(0.55, 0.30, 0.80);
  float value = 0.0;
  for (int k = 0; k < 6; k++) {
    vec2 paneC = vec2(0.14 + float(k) * 0.145, 0.78);
    vec2 shadowC = paneC + vec2(sunShift, -0.42);
    float dPane = length(vec2((p.x - paneC.x) * 1.5, p.y - paneC.y)) - 0.085;
    float dShadow = length(vec2((p.x - shadowC.x) * 1.5, (p.y - shadowC.y) * 0.72)) - 0.10;
    float shadowMask = (1.0 - smoothstep(-0.02, 0.035, dShadow));
    vec3 shadowCol = uOn > 0.5 ? paneCols[k] * uTransmittance + vec3(0.10, 0.10, 0.10) : vec3(0.16, 0.16, 0.18);
    col = mix(col, shadowCol, shadowMask * 0.88);
    float paneMask = (1.0 - smoothstep(-0.012, 0.012, dPane));
    col = mix(col, paneCols[k] * 1.05, paneMask);
    value = max(value, shadowMask);
  }
  float frame = (1.0 - smoothstep(0.004, 0.012, abs(p.y - 0.78) - 0.13)) * (1.0 - smoothstep(0.48, 0.50, abs(p.x - 0.50)));
  col = mix(col, vec3(0.18, 0.16, 0.14), frame * 0.7);
  gl_FragColor = vec4(col, 1.0);
}
