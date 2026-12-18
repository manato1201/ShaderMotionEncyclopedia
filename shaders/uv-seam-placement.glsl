// UVの継ぎ目を目立たない場所へ(GLSL)
// 球面UVの切れ目(継ぎ目)を置く経度を選ぶ芯。onは裏側の海へ、offは正面の大陸へ継ぎ目が来て模様が断ち切れる。
// uv が入力(場所・深度・反復回数など項目ごとに意味を持つ)、uOn=0 が比較の off。
// 位相 ph=fract(uTime/uLoop) で進み、係数は整数周期なのでループの頭と尻が一致する。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}

//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.6078, 0.3647, 0.8980
uniform vec3 uColorB; // @default 0.9451, 0.3569, 0.7098
uniform vec3 uColorC; // @default 0.9961, 0.8941, 0.2510
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float ph = fract(uTime / uLoop);
  float on = uOn;
  float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  float value = 0.0; vec3 col = colA; vec3 disp = vec3(0.0);
  float seamLon = mix(0.50, 0.88, on);                       // 継ぎ目の経度(正面/裏側)
  float u = fract(uv.x - seamLon + 0.5);                     // 継ぎ目で切るUV
  float continent = smoothstep(0.52, 0.60, fbm2(vec2(u * 5.0, uv.y * 3.0)));
  float poleStretch = sin(uv.y * 3.14159);                   // 極ほど横に伸びる
  float checker = fract((floor(u * 24.0 * max(poleStretch, 0.15)) + floor(uv.y * 12.0)) * 0.5) * 2.0;
  col = mix(colA, colB, continent);
  col *= 0.82 + 0.18 * checker;
  float seam = smoothstep(0.008, 0.0, abs(uv.x - seamLon));
  col = mix(col, colC, seam);                                // 継ぎ目の線
  float front = smoothstep(0.25, 0.0, abs(uv.x - 0.5));      // 正面の目立つ範囲
  value = seam + front * (1.0 - on) * seam * 2.0 + continent * 0.3;
  disp = vec3(0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.6078, 0.3647, 0.8980
uniform vec3 uColorB; // @default 0.9451, 0.3569, 0.7098
uniform vec3 uColorC; // @default 0.9961, 0.8941, 0.2510
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float ph = fract(uTime / uLoop);
  float on = uOn;
  float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  float value = 0.0; vec3 col = colA; vec3 disp = vec3(0.0);
  float seamLon = mix(0.50, 0.88, on);                       // 継ぎ目の経度(正面/裏側)
  float u = fract(uv.x - seamLon + 0.5);                     // 継ぎ目で切るUV
  float continent = smoothstep(0.52, 0.60, fbm2(vec2(u * 5.0, uv.y * 3.0)));
  float poleStretch = sin(uv.y * 3.14159);                   // 極ほど横に伸びる
  float checker = fract((floor(u * 24.0 * max(poleStretch, 0.15)) + floor(uv.y * 12.0)) * 0.5) * 2.0;
  col = mix(colA, colB, continent);
  col *= 0.82 + 0.18 * checker;
  float seam = smoothstep(0.008, 0.0, abs(uv.x - seamLon));
  col = mix(col, colC, seam);                                // 継ぎ目の線
  float front = smoothstep(0.25, 0.0, abs(uv.x - 0.5));      // 正面の目立つ範囲
  value = seam + front * (1.0 - on) * seam * 2.0 + continent * 0.3;
  disp = vec3(0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
