// ボケの絞り形状(GLSL)
// ぼけた光点の形は絞りの開口形状そのもの。六角形の距離場で光点を
// 描き、絞りを開くほど大きく丸に近づける。
// uOn = 1 が技法側、0 が比較側(円形のボケ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uBlades; // @default 6  絞り羽根の枚数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 col = mix(vec3(0.04, 0.05, 0.12), vec3(0.10, 0.13, 0.28), uv.y);
  float openK = 0.5 + 0.5 * sin(ph * TAU);
  float radius = mix(0.045, 0.105, openK);
  float value = 0.0;
  for (int k = 0; k < 42; k++) {
    float h1 = fract(sin(float(k) * 127.1) * 43758.5453);
    float h2 = fract(sin(float(k) * 311.7) * 12543.123);
    vec2 center = vec2(0.06 + h1 * 0.88, 0.12 + h2 * 0.72);
    vec2 dp = vec2((uv.x - center.x) * 1.55, uv.y - center.y);
    float dist = length(dp);
    float ang = atan(dp.y, dp.x);
    float sector = TAU / uBlades;
    float polyR = radius * cos(sector * 0.5) / max(cos(ang - floor(ang / sector) * sector - sector * 0.5), 0.35);
    float shapeR = uOn > 0.5 ? mix(polyR, radius, openK * 0.55) : radius;
    float mask = smoothstep(shapeR, shapeR - 0.012, dist);
    vec3 lightCol = mix(vec3(1.0, 0.75, 0.40), vec3(0.55, 0.80, 1.0), h2);
    col += lightCol * mask * 0.55;
    value = max(value, mask);
  }
  col = col / (1.0 + col * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
