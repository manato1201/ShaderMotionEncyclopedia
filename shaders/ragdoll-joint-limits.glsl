// ラグドール(関節の可動域で止まる)(GLSL)
// 関節角を可動域[min,max]でクランプして逆向きに折れるのを防ぐラグドールの芯。肘は-140..0度、膝は0..130度。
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
uniform float uLoop; // @default 10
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
  float fall = sin(TAU * ph);
  float elbowRaw = -2.95 * (0.5 + 0.5 * fall);               // 制限なしだと-169度まで折れる
  float elbow = mix(elbowRaw, clamp(elbowRaw, -2.44, 0.0), on); // -140..0度で止まる
  float kneeRaw = 1.9 * (0.5 + 0.5 * cos(TAU * ph));
  float knee = clamp(kneeRaw, 0.0, 2.27);                    // 0..130度(どちらも制限内)
  vec2 shoulder = vec2(-0.10, 0.18);
  vec2 elbowPos = shoulder + vec2(sin(0.5), -cos(0.5)) * 0.30;
  vec2 handPos = elbowPos + vec2(sin(0.5 + elbow), -cos(0.5 + elbow)) * 0.28;
  float upper = smoothstep(0.045, 0.03, length(p - mix(shoulder, elbowPos, 0.5)));
  float fore = smoothstep(0.045, 0.03, length(p - mix(elbowPos, handPos, 0.5)));
  float hand = smoothstep(0.07, 0.05, length(p - handPos));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(upper, fore));
  col = mix(col, vec3(0.95, 0.80, 0.65), hand);
  value = abs(elbowRaw - elbow) + knee * 0.15;               // 制限で止めた量
  disp = vec3(handPos.x * 0.3 * amt, handPos.y * 0.2, 0.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position + disp, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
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
  float fall = sin(TAU * ph);
  float elbowRaw = -2.95 * (0.5 + 0.5 * fall);               // 制限なしだと-169度まで折れる
  float elbow = mix(elbowRaw, clamp(elbowRaw, -2.44, 0.0), on); // -140..0度で止まる
  float kneeRaw = 1.9 * (0.5 + 0.5 * cos(TAU * ph));
  float knee = clamp(kneeRaw, 0.0, 2.27);                    // 0..130度(どちらも制限内)
  vec2 shoulder = vec2(-0.10, 0.18);
  vec2 elbowPos = shoulder + vec2(sin(0.5), -cos(0.5)) * 0.30;
  vec2 handPos = elbowPos + vec2(sin(0.5 + elbow), -cos(0.5 + elbow)) * 0.28;
  float upper = smoothstep(0.045, 0.03, length(p - mix(shoulder, elbowPos, 0.5)));
  float fore = smoothstep(0.045, 0.03, length(p - mix(elbowPos, handPos, 0.5)));
  float hand = smoothstep(0.07, 0.05, length(p - handPos));
  col = mix(colA, colB, uv.y);
  col = mix(col, colC, max(upper, fore));
  col = mix(col, vec3(0.95, 0.80, 0.65), hand);
  value = abs(elbowRaw - elbow) + knee * 0.15;               // 制限で止めた量
  disp = vec3(handPos.x * 0.3 * amt, handPos.y * 0.2, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
