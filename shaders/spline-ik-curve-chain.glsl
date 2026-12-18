// 曲線で操る尻尾・背骨(スプラインIK)(GLSL)
// 3次ベジェ曲線上の位置と接線で関節列を配置するスプラインIKの芯。曲線の形を整えるだけで全体が滑らかに曲がる。offは制御点列の折れ線。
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
uniform float uLoop; // @default 5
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
  vec2 c0 = vec2(-0.45, -0.25); vec2 c3 = vec2(0.45, 0.22);
  vec2 c1 = vec2(-0.15, 0.30 + 0.18 * sin(TAU * ph));
  vec2 c2 = vec2(0.18, -0.28 + 0.18 * cos(TAU * ph));
  float t = uv.x;
  vec2 curve = pow(1.0 - t, 3.0) * c0 + 3.0 * pow(1.0 - t, 2.0) * t * c1
             + 3.0 * (1.0 - t) * t * t * c2 + pow(t, 3.0) * c3;
  vec2 tangent = 3.0 * pow(1.0 - t, 2.0) * (c1 - c0)
               + 6.0 * (1.0 - t) * t * (c2 - c1) + 3.0 * t * t * (c3 - c2);
  vec2 poly = (t < 0.34) ? mix(c0, c1, t / 0.34)
            : (t < 0.67) ? mix(c1, c2, (t - 0.34) / 0.33)
                         : mix(c2, c3, (t - 0.67) / 0.33);   // off: 折れ線
  vec2 spine = mix(poly, curve, on);
  float distCurve = abs(p.y - spine.y);
  float chain = exp(-distCurve * 26.0);
  float joints = smoothstep(0.06, 0.02, abs(fract(t * 16.0) - 0.5));
  col = mix(colA, colB, uv.y);
  col += colC * chain * (0.45 + 0.55 * joints) * amt;
  value = length(tangent) * 0.4 + chain * 0.4;
  disp = vec3(0.0, (spine.y - 0.0) * 0.35, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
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
  vec2 c0 = vec2(-0.45, -0.25); vec2 c3 = vec2(0.45, 0.22);
  vec2 c1 = vec2(-0.15, 0.30 + 0.18 * sin(TAU * ph));
  vec2 c2 = vec2(0.18, -0.28 + 0.18 * cos(TAU * ph));
  float t = uv.x;
  vec2 curve = pow(1.0 - t, 3.0) * c0 + 3.0 * pow(1.0 - t, 2.0) * t * c1
             + 3.0 * (1.0 - t) * t * t * c2 + pow(t, 3.0) * c3;
  vec2 tangent = 3.0 * pow(1.0 - t, 2.0) * (c1 - c0)
               + 6.0 * (1.0 - t) * t * (c2 - c1) + 3.0 * t * t * (c3 - c2);
  vec2 poly = (t < 0.34) ? mix(c0, c1, t / 0.34)
            : (t < 0.67) ? mix(c1, c2, (t - 0.34) / 0.33)
                         : mix(c2, c3, (t - 0.67) / 0.33);   // off: 折れ線
  vec2 spine = mix(poly, curve, on);
  float distCurve = abs(p.y - spine.y);
  float chain = exp(-distCurve * 26.0);
  float joints = smoothstep(0.06, 0.02, abs(fract(t * 16.0) - 0.5));
  col = mix(colA, colB, uv.y);
  col += colC * chain * (0.45 + 0.55 * joints) * amt;
  value = length(tangent) * 0.4 + chain * 0.4;
  disp = vec3(0.0, (spine.y - 0.0) * 0.35, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
