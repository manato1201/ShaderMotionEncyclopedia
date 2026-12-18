// スクリーンスペース反射(SSR)(GLSL)
// 反射方向へ画面内の深度を辿るSSRの最小実装。床の各点から反射レイを
// 画面空間で進め、当たった場所の色を映り込みにする。
// uOn = 1 が技法側、0 が比較側(乾いた床・映り込みなし)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uSteps; // @default 24  反射レイの段数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 col = mix(vec3(0.05, 0.06, 0.12), vec3(0.12, 0.14, 0.26), uv.y);
  for (int k = 0; k < 4; k++) {
    vec2 c = vec2(0.16 + float(k) * 0.23, 0.72);
    float signMask = (abs(uv.x - c.x) < 0.075 && abs(uv.y - c.y) < 0.13) ? 1.0 : 0.0;
    vec3 neon = k == 0 ? vec3(1.0, 0.30, 0.55) : (k == 1 ? vec3(0.25, 0.85, 1.0) : (k == 2 ? vec3(1.0, 0.75, 0.25) : vec3(0.45, 1.0, 0.55)));
    col = mix(col, neon, signMask);
  }
  float value = 0.0;
  if (uv.y < 0.42) {
    vec3 refl = vec3(0.0, 0.0, 0.0);
    float hit = 0.0;
    if (uOn > 0.5) {
      vec2 rayPos = uv;
      float rayDepth = 0.42 + (0.42 - uv.y) * 0.9;
      for (int stepI = 0; stepI < 24; stepI++) {
        rayPos += vec2(0.0, 0.035);
        rayDepth -= 0.028;
        if (rayPos.y > 1.0) break;
        float ds = 1.0;
        vec3 hitCol = mix(vec3(0.05, 0.06, 0.12), vec3(0.12, 0.14, 0.26), rayPos.y);
        for (int k = 0; k < 4; k++) {
          vec2 c = vec2(0.16 + float(k) * 0.23, 0.72);
          if (abs(rayPos.x - c.x) < 0.075 && abs(rayPos.y - c.y) < 0.13) {
            ds = 0.55;
            hitCol = k == 0 ? vec3(1.0, 0.30, 0.55) : (k == 1 ? vec3(0.25, 0.85, 1.0) : (k == 2 ? vec3(1.0, 0.75, 0.25) : vec3(0.45, 1.0, 0.55)));
          }
        }
        if (rayDepth < ds) { refl = hitCol; hit = 1.0; break; }
      }
    }
    float ripple = 0.85 + 0.15 * sin(uv.x * 90.0 + ph * TAU);
    col = vec3(0.08, 0.09, 0.14) + refl * hit * 0.75 * ripple;
    value = hit;
  }
  gl_FragColor = vec4(col, 1.0);
}
