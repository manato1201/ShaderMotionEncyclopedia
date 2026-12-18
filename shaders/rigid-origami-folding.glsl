// 折り紙の折り畳み(剛体折り)(GLSL)
// 面は曲げず折り線の二面角だけを変える剛体折りの芯。ヒンジ右側の点はヒンジ軸まわりの回転だけで動き、面内の距離が保たれる。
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
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.16, 0.42, 0.48
uniform vec3 uColorB; // @default 0.35, 0.75, 0.72
uniform vec3 uColorC; // @default 0.98, 0.80, 0.35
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
  float fold = mix(1.5708, (0.5 + 0.5 * cos(TAU * ph)) * 1.5708, on); // 二面角 0..90度
  float hingeX = 0.5;
  float beyond = max(uv.x - hingeX, 0.0);                    // ヒンジからの距離
  disp.x = -beyond * (1.0 - cos(fold)) * amt;                // 回転で横へ寄る
  disp.z = beyond * sin(fold) * amt;                         // 回転で手前へ起きる
  float panelShade = (uv.x > hingeX) ? 0.45 + 0.55 * cos(fold) : 1.0;
  float crease = smoothstep(0.012, 0.0, abs(uv.x - hingeX));
  col = mix(colA, colB, uv.y) * panelShade;
  col = mix(col, colC, crease);
  value = fold / 1.5708;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uAmount; // @default 1
uniform vec3 uColorA; // @default 0.16, 0.42, 0.48
uniform vec3 uColorB; // @default 0.35, 0.75, 0.72
uniform vec3 uColorC; // @default 0.98, 0.80, 0.35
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
  float fold = mix(1.5708, (0.5 + 0.5 * cos(TAU * ph)) * 1.5708, on); // 二面角 0..90度
  float hingeX = 0.5;
  float beyond = max(uv.x - hingeX, 0.0);                    // ヒンジからの距離
  disp.x = -beyond * (1.0 - cos(fold)) * amt;                // 回転で横へ寄る
  disp.z = beyond * sin(fold) * amt;                         // 回転で手前へ起きる
  float panelShade = (uv.x > hingeX) ? 0.45 + 0.55 * cos(fold) : 1.0;
  float crease = smoothstep(0.012, 0.0, abs(uv.x - hingeX));
  col = mix(colA, colB, uv.y) * panelShade;
  col = mix(col, colC, crease);
  value = fold / 1.5708;
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
