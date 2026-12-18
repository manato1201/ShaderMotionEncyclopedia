// 高度霧(谷に溜まる霧)(GLSL)
// 密度が高度で指数減衰する霧の光学的厚さを視線に沿って解析積分する。
// 谷は濃く山頂は晴れる。off は距離だけの一様霧。
// uOn = 1 が技法側、0 が比較側(一様な霧で山頂まで霞む)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uScaleHeight; // @default 0.62  霧のスケールハイト
uniform float uDensity; // @default 0.55  地表付近の霧密度
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float camY = 1.45;
  vec3 col = mix(vec3(0.98, 0.85, 0.62), vec3(0.45, 0.68, 0.90), uv.y);
  for (int layer = 0; layer < 4; layer++) {
    float dist = 14.0 - float(layer) * 3.2;
    float baseY = 0.10 + float(layer) * 0.05;
    float ridge = baseY + 0.42 * exp(-pow((uv.x - 0.22 - float(layer) * 0.19) * 2.6, 2.0))
                + 0.34 * exp(-pow((uv.x - 0.78 + float(layer) * 0.07) * 3.1, 2.0));
    float mask = (1.0 - smoothstep(-0.008, 0.008, uv.y - ridge));
    float surfY = ridge * 4.2;
    float dy = surfY - camY;
    float tau = 0.0;
    if (uOn > 0.5) {
      if (abs(dy) < 0.001) {
        tau = uDensity * exp(-camY / uScaleHeight) * dist;
      } else {
        tau = uDensity * exp(-camY / uScaleHeight) * (uScaleHeight / dy) * (1.0 - exp(-dy / uScaleHeight)) * dist / max(dist, 0.001) * dist * 0.14;
      }
    } else {
      tau = uDensity * dist * 0.11;
    }
    float fogF = 1.0 - exp(-max(tau, 0.0));
    vec3 rock = mix(vec3(0.20, 0.32, 0.30), vec3(0.42, 0.52, 0.55), float(layer) * 0.22);
    vec3 fogCol = vec3(0.92, 0.94, 0.96);
    vec3 layerCol = mix(rock, fogCol, clamp(fogF, 0.0, 1.0));
    col = mix(col, layerCol, mask);
    if (layer == 3) {
      float lamp = (1.0 - smoothstep(0.008, 0.020, length(vec2((uv.x - 0.62) * 1.6, uv.y - 0.78))));
      col += vec3(1.0, 0.80, 0.45) * lamp * (0.75 + 0.25 * sin(ph * TAU));
    }
  }
  float value = exp(-uv.y * 4.2 / uScaleHeight);
  gl_FragColor = vec4(col, 1.0);
}
