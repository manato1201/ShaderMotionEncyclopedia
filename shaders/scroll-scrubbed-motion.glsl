// スクロール連動UI(送る量で場面が進む)(GLSL)
// 場面の進行がスクロール量の関数として決まるスクラブ。戻せば逆再生。
// off はスクロールと無関係に時間で進む。
// uOn = 1 が技法側、0 が比較側(時間で勝手に進む)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uCards; // @default 5  カードの枚数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float scroll = 1.0 - abs(1.0 - 2.0 * ph);
  float progress = uOn > 0.5 ? scroll : fract(ph * 1.7);
  vec3 col = vec3(0.10, 0.11, 0.15);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.27, abs(uv.y - 0.5) - 0.44)));
  col = mix(col, vec3(0.94, 0.95, 0.97), phone);
  float value = progress;
  for (int k = 0; k < 5; k++) {
    float appear = clamp(progress * uCards - float(k), 0.0, 1.0);
    float cardY = 0.80 - float(k) * 0.155 - (1.0 - appear) * 0.10;
    float card = (1.0 - smoothstep(-0.008, 0.008, max(abs(uv.x - 0.48) - 0.20, abs(uv.y - cardY) - 0.062)));
    vec3 cardCol = mix(vec3(0.25, 0.55, 0.85), vec3(0.92, 0.58, 0.30), float(k) / 4.0);
    col = mix(col, cardCol, card * phone * appear);
  }
  float barBg = (1.0 - smoothstep(-0.004, 0.004, max(abs(uv.x - 0.745) - 0.010, abs(uv.y - 0.5) - 0.40)));
  col = mix(col, vec3(0.82, 0.84, 0.88), barBg * phone);
  float thumbY = mix(0.86, 0.14, scroll);
  float thumb = (1.0 - smoothstep(-0.005, 0.005, max(abs(uv.x - 0.745) - 0.014, abs(uv.y - thumbY) - 0.055)));
  col = mix(col, vec3(0.30, 0.32, 0.38), thumb * phone);
  gl_FragColor = vec4(col, 1.0);
}
