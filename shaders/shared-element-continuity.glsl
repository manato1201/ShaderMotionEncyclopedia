// 共通要素遷移(写真カードがそのまま拡大)(GLSL)
// FLIP遷移:要素の矩形(位置・大きさ)を補間し、中身も一緒に拡大する。
// off はフェードアウトして別の場所にフェードインする。
// uOn = 1 が技法側、0 が比較側(消えて別の場所に現れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uDuration; // @default 1.2  遷移にかかる秒数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float tSec = ph * 4.0;
  float lt = tSec < 2.0 ? tSec : 4.0 - tSec;
  float k = clamp(lt / uDuration, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  vec2 fromC = vec2(0.24, 0.34);
  vec2 toC = vec2(0.54, 0.58);
  float fromW = 0.30;
  float toW = 0.78;
  vec2 center = mix(fromC, toC, k);
  float w = mix(fromW, toW, k);
  float alpha = 1.0;
  if (uOn < 0.5) {
    if (k < 0.5) { center = fromC; w = fromW; alpha = 1.0 - k * 2.0; }
    else { center = toC; w = toW; alpha = k * 2.0 - 1.0; }
  }
  vec2 local = (uv - center) / vec2(w, w * 0.72);
  float inRect = (1.0 - smoothstep(0.50, 0.52, abs(local.x))) * (1.0 - smoothstep(0.50, 0.52, abs(local.y)));
  vec3 photo = mix(vec3(0.25, 0.55, 0.80), vec3(0.65, 0.85, 0.95), local.y + 0.5);
  photo = mix(photo, vec3(0.30, 0.55, 0.35), (1.0 - smoothstep(-0.20, -0.05, local.y)));
  photo += vec3(0.95, 0.75, 0.30) * (1.0 - smoothstep(0.12, 0.16, length(local - vec2(0.28, 0.24))));
  vec3 col = vec3(0.12, 0.13, 0.18);
  float listCard = (1.0 - smoothstep(0.0, 0.02, abs(uv.x - 0.24) - 0.15)) * (1.0 - smoothstep(0.0, 0.02, abs(uv.y - 0.34) - 0.11));
  col = mix(col, vec3(0.22, 0.24, 0.30), listCard * 0.8);
  col = mix(col, photo, inRect * alpha);
  float value = inRect * alpha;
  gl_FragColor = vec4(col, 1.0);
}
