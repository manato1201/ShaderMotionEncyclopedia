// 表面を伝う出現(測地距離ディゾルブ)(GLSL)
// 結び目曲線の最近傍点を探し、その弧パラメータを表面距離として
// 出現前線を進める。off は種点からの直線距離で広がる。
// uOn = 1 が技法側、0 が比較側(直線距離で別の輪へ飛び火する)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uFrontWidth; // @default 0.035  前線の光る帯の幅
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2((uv.x - 0.5) * 2.2, (uv.y - 0.5) * 1.45);
  float bestD = 10.0;
  float bestS = 0.0;
  for (int k = 0; k < 160; k++) {
    float ss = float(k) / 160.0;
    float ang = ss * TAU;
    vec2 cp = vec2(sin(ang) * 1.18 + sin(ang * 3.0) * 0.34, cos(ang) * 0.72 + cos(ang * 2.0) * 0.27);
    float d = length(p - cp);
    if (d < bestD) { bestD = d; bestS = ss; }
  }
  vec2 seed = vec2(sin(0.0) * 1.18 + sin(0.0) * 0.34, cos(0.0) * 0.72 + cos(0.0) * 0.27);
  float front = ph;
  float revealSurf = (1.0 - smoothstep(-0.012, 0.012, bestS - front));
  float revealEuclid = (1.0 - smoothstep(-0.03, 0.03, length(p - seed) - front * 2.3));
  float reveal = uOn > 0.5 ? revealSurf : revealEuclid;
  float tube = (1.0 - smoothstep(0.13, 0.17, bestD));
  float edgeSurf = 1.0 - smoothstep(0.0, uFrontWidth, abs(bestS - front));
  float edgeEuclid = 1.0 - smoothstep(0.0, 0.09, abs(length(p - seed) - front * 2.3));
  float edge = uOn > 0.5 ? edgeSurf : edgeEuclid;
  vec3 col = mix(vec3(0.07, 0.09, 0.14), vec3(0.16, 0.20, 0.28), uv.y);
  col = mix(col, vec3(0.30, 0.34, 0.42), tube * 0.75);
  col = mix(col, vec3(0.98, 0.72, 0.25), tube * reveal);
  col += vec3(1.0, 0.85, 0.45) * tube * edge * 0.9;
  float value = tube * reveal;
  gl_FragColor = vec4(col, 1.0);
}
