// 誤差拡散ディザ(GLSL)
// Floyd-Steinberg法そのもの:走査順に二値化し、切り捨て誤差を
// 7/16・3/16・5/16・1/16で未処理の隣へ配る。off はしきい値だけ。
// uOn = 1 が技法側、0 が比較側(単純な二値化で階調が潰れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uThreshold; // @default 0.5  二値化のしきい値
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 grid = vec2(24.0, 18.0);
  vec2 cell = floor(uv * grid);
  float eCur[26];
  float eNext[26];
  for (int k = 0; k < 26; k++) { eCur[k] = 0.0; eNext[k] = 0.0; }
  float result = 0.0;
  float sceneCell = 0.0;
  for (int row = 0; row < 18; row++) {
    float carry = 0.0;
    for (int colI = 0; colI < 24; colI++) {
      vec2 q = vec2((float(colI) + 0.5) / 24.0, (float(row) + 0.5) / 18.0);
      float ridge = 0.42 + 0.16 * sin(q.x * 9.0 + 1.7) + 0.08 * sin(q.x * 23.0);
      float scene = 0.88 - 0.45 * q.y;
      if (q.y < ridge) scene = 0.18 + 0.35 * q.y;
      float sunD = length(q - vec2(0.72 + 0.08 * sin(ph * TAU), 0.78));
      if (sunD < 0.13) scene = 0.97;
      float val = scene + eCur[colI + 1] + carry;
      float outV = val > uThreshold ? 1.0 : 0.0;
      float err = val - outV;
      carry = err * 7.0 / 16.0;
      eNext[colI] += err * 3.0 / 16.0;
      eNext[colI + 1] += err * 5.0 / 16.0;
      eNext[colI + 2] += err * 1.0 / 16.0;
      if (float(colI) == cell.x && float(row) == cell.y) { result = outV; sceneCell = scene; }
    }
    for (int k = 0; k < 26; k++) { eCur[k] = eNext[k]; eNext[k] = 0.0; }
  }
  float bw = uOn > 0.5 ? result : (sceneCell > uThreshold ? 1.0 : 0.0);
  vec3 col = mix(vec3(0.08, 0.09, 0.14), vec3(0.96, 0.94, 0.88), bw);
  float value = bw;
  gl_FragColor = vec4(col, 1.0);
}
