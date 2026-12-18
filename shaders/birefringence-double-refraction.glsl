// 方解石の複屈折(二重に見える文字)(GLSL)
// 常光と異常光で屈折率が違うため像が二つに分かれる。異常光のずれは
// 結晶の回転で向きが変わる。文字模様を2回標本化して平均する。
// uOn = 1 が技法側、0 が比較側(ただの透明な板で像は一つ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uSplit; // @default 0.34  像のずれの最大量
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float rot = sin(ph * TAU) * 0.49;
  vec2 splitDir = vec2(cos(rot), sin(rot));
  vec2 offset = splitDir * uSplit * 0.16 * uOn;
  vec3 accum = vec3(0.0, 0.0, 0.0);
  for (int ray = 0; ray < 2; ray++) {
    vec2 q = uv + (ray == 0 ? vec2(0.0, 0.0) : offset);
    vec2 cell = vec2(fract(q.x * 7.0), fract(q.y * 5.0));
    float glyph = 0.0;
    float colBar = abs(cell.x - 0.30) < 0.07 && cell.y > 0.22 && cell.y < 0.78 ? 1.0 : 0.0;
    float rowBar = abs(cell.y - 0.72) < 0.06 && cell.x > 0.22 && cell.x < 0.72 ? 1.0 : 0.0;
    float midBar = abs(cell.y - 0.48) < 0.05 && cell.x > 0.30 && cell.x < 0.66 ? 1.0 : 0.0;
    float diag = abs((cell.x - 0.30) - (0.72 - cell.y) * 0.8) < 0.06 && cell.y > 0.22 && cell.y < 0.72 ? 1.0 : 0.0;
    glyph = max(max(colBar, rowBar), max(midBar, diag));
    vec3 paper = vec3(0.94, 0.92, 0.86);
    vec3 ink = vec3(0.10, 0.10, 0.14);
    accum += mix(paper, ink, glyph);
  }
  vec3 col = accum * 0.5;
  vec2 cp = (uv - 0.5) * vec2(1.5, 1.0);
  float crystal = (1.0 - smoothstep(-0.012, 0.012, max(abs(cp.x) - 0.52, abs(cp.y) - 0.34)));
  col = mix(col, col * vec3(0.92, 0.97, 1.05) + vec3(0.04, 0.05, 0.06), crystal);
  float edge = (1.0 - smoothstep(0.003, 0.010, abs(max(abs(cp.x) - 0.52, abs(cp.y) - 0.34))));
  col = mix(col, vec3(0.55, 0.65, 0.75), edge * 0.8);
  float value = crystal;
  gl_FragColor = vec4(col, 1.0);
}
