// 絵画調フィルタ(桑原)(GLSL)
// 桑原フィルタそのもの:4象限それぞれの平均と分散を標本から計算し、
// 分散最小の象限の平均色を選ぶ。輪郭を跨がないので境目が残る。
// uOn = 1 が技法側、0 が比較側(細部まで写実的な風景)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uRadius; // @default 0.04  象限の半径(UV)
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float rad = mix(0.0006, uRadius, uOn);
  vec3 bestMean = vec3(0.0, 0.0, 0.0);
  float bestVar = 1e9;
  for (int quad = 0; quad < 4; quad++) {
    vec2 qc = vec2((quad == 1 || quad == 3) ? 1.0 : -1.0, quad >= 2 ? 1.0 : -1.0);
    vec3 mean = vec3(0.0, 0.0, 0.0);
    float meanSq = 0.0;
    for (int sy = 0; sy < 3; sy++) {
      for (int sx = 0; sx < 3; sx++) {
        vec2 q = uv + (qc * 0.5 + vec2(float(sx) - 1.0, float(sy) - 1.0) * 0.5) * rad * vec2(1.0, 1.45);
        float ridge = 0.58 + 0.13 * sin(q.x * 8.0 + 1.1) + 0.05 * sin(q.x * 21.0);
        vec3 scene = mix(vec3(0.98, 0.80, 0.55), vec3(0.45, 0.65, 0.90), clamp(q.y, 0.0, 1.0));
        if (q.y < ridge) scene = mix(vec3(0.20, 0.42, 0.28), vec3(0.45, 0.62, 0.38), q.y);
        if (q.y < ridge - 0.16) scene = mix(vec3(0.16, 0.34, 0.24), vec3(0.55, 0.72, 0.35), q.y * 1.6);
        float sunD = length(vec2((q.x - 0.74) * 1.5, q.y - 0.80));
        if (sunD < 0.09) scene = vec3(1.0, 0.88, 0.55);
        float detail = 0.06 * sin(q.x * 160.0 + sin(q.y * 130.0) * 3.0) * sin(q.y * 150.0);
        scene += vec3(detail, detail, detail);
        mean += scene;
        float lum = dot(scene, vec3(0.299, 0.587, 0.114));
        meanSq += lum * lum;
      }
    }
    mean /= 9.0;
    float meanLum = dot(mean, vec3(0.299, 0.587, 0.114));
    float variance = meanSq / 9.0 - meanLum * meanLum;
    if (variance < bestVar) { bestVar = variance; bestMean = mean; }
  }
  vec3 col = bestMean;
  float value = clamp(bestVar * 40.0, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
