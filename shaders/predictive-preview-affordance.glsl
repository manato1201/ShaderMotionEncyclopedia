// 次のカードが覗くUI(横スクロールの予告)(GLSL)
// カード幅と覗き幅(13%)からレイアウトを計算し、送り量に応じて
// カード列を平行移動する。off は全幅カードで次が見えない。
// uOn = 1 が技法側、0 が比較側(次が見えず送れるか分からない)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uPeek; // @default 0.13  覗き幅(カード幅比)
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float cardW = uOn > 0.5 ? 1.0 / (1.0 + uPeek) : 1.0;
  float gap = 0.035;
  float scroll = floor(ph * 5.0) + smoothstep(0.55, 0.95, fract(ph * 5.0));
  float x = uv.x + scroll * (cardW + gap);
  float idx = floor(x / (cardW + gap));
  float localX = fract(x / (cardW + gap));
  float inCard = smoothstep(0.0, 0.02, localX) * (1.0 - smoothstep(0.98, 1.0, localX));
  float inY = smoothstep(0.16, 0.19, uv.y) * (1.0 - smoothstep(0.81, 0.84, uv.y));
  float hash = fract(sin(idx * 127.1) * 43758.5453);
  vec3 cardCol = mix(vec3(0.20, 0.45, 0.75), vec3(0.90, 0.55, 0.25), hash);
  cardCol = mix(cardCol, vec3(0.95, 0.95, 0.97), (1.0 - smoothstep(0.60, 0.62, uv.y)) * 0.9);
  float photo = smoothstep(0.10, 0.12, localX) * (1.0 - smoothstep(0.88, 0.90, localX)) * smoothstep(0.66, 0.68, uv.y) * (1.0 - smoothstep(0.78, 0.80, uv.y));
  cardCol = mix(cardCol, mix(vec3(0.35, 0.65, 0.85), vec3(0.95, 0.75, 0.45), localX), photo);
  vec3 col = vec3(0.10, 0.11, 0.15);
  col = mix(col, cardCol, inCard * inY);
  float dots = 0.0;
  for (int k = 0; k < 5; k++) {
    float d = length(vec2((uv.x - (0.38 + float(k) * 0.06)) * 1.6, uv.y - 0.08));
    float isActive = abs(float(k) - (scroll - floor(scroll / 5.0) * 5.0)) < 0.5 ? 1.0 : 0.0;
    dots = max(dots, (1.0 - smoothstep(0.010, 0.018, d)) * (0.35 + 0.65 * isActive));
  }
  col = mix(col, vec3(0.95, 0.85, 0.60), dots);
  float value = inCard * inY;
  gl_FragColor = vec4(col, 1.0);
}
