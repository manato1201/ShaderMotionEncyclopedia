// CCD IK(末端から関節を回す)(GLSL)
// 末端側の関節から順に、先端が目標を向くよう角度差(atan2の外積・内積)を足すCCD反復の芯。uv.xが反復回数(1..14)の掃引で、右ほど先端が目標へ届く。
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
  vec2 target = vec2(0.55 * cos(TAU * ph), 0.85 + 0.45 * sin(TAU * ph));
  float a0 = 0.5; float a1 = -0.7; float a2 = 0.6; float a3 = -0.4; // 関節角(相対)
  float seg = 0.55;
  float iterLimit = mix(1.0, 1.0 + floor(uv.x * 13.99), on); // off: 1回だけ
  for (int it = 0; it < 14; it++) {
    if (float(it) >= iterLimit) break;
    for (int j = 3; j >= 0; j--) {                           // 末端側から根元へ
      vec2 joint = vec2(0.0); vec2 tip = vec2(0.0); float ang = 0.0;
      for (int k = 0; k < 4; k++) {
        if (k == j) joint = tip;
        float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
        ang += ak;
        tip += seg * vec2(sin(ang), cos(ang));               // 順運動学(FK)
      }
      vec2 toTip = tip - joint; vec2 toTgt = target - joint;
      float dAng = atan(toTip.x * toTgt.y - toTip.y * toTgt.x, dot(toTip, toTgt));
      if (j == 0) a0 += dAng; else if (j == 1) a1 += dAng;
      else if (j == 2) a2 += dAng; else a3 += dAng;
    }
  }
  vec2 tipF = vec2(0.0); float angF = 0.0;
  for (int k = 0; k < 4; k++) {
    float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
    angF += ak; tipF += seg * vec2(sin(angF), cos(angF));
  }
  float err = length(target - tipF);
  value = clamp(1.0 - err / 1.6, 0.0, 1.0);                  // 届くほど1
  col = mix(colA, colB, value);
  col = mix(col, colC, smoothstep(0.06, 0.02, abs(uv.y - value)) * 0.8); // 誤差曲線
  disp = vec3(0.0, (tipF.y - 1.0) * 0.05, 0.0);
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
  vec2 target = vec2(0.55 * cos(TAU * ph), 0.85 + 0.45 * sin(TAU * ph));
  float a0 = 0.5; float a1 = -0.7; float a2 = 0.6; float a3 = -0.4; // 関節角(相対)
  float seg = 0.55;
  float iterLimit = mix(1.0, 1.0 + floor(uv.x * 13.99), on); // off: 1回だけ
  for (int it = 0; it < 14; it++) {
    if (float(it) >= iterLimit) break;
    for (int j = 3; j >= 0; j--) {                           // 末端側から根元へ
      vec2 joint = vec2(0.0); vec2 tip = vec2(0.0); float ang = 0.0;
      for (int k = 0; k < 4; k++) {
        if (k == j) joint = tip;
        float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
        ang += ak;
        tip += seg * vec2(sin(ang), cos(ang));               // 順運動学(FK)
      }
      vec2 toTip = tip - joint; vec2 toTgt = target - joint;
      float dAng = atan(toTip.x * toTgt.y - toTip.y * toTgt.x, dot(toTip, toTgt));
      if (j == 0) a0 += dAng; else if (j == 1) a1 += dAng;
      else if (j == 2) a2 += dAng; else a3 += dAng;
    }
  }
  vec2 tipF = vec2(0.0); float angF = 0.0;
  for (int k = 0; k < 4; k++) {
    float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
    angF += ak; tipF += seg * vec2(sin(angF), cos(angF));
  }
  float err = length(target - tipF);
  value = clamp(1.0 - err / 1.6, 0.0, 1.0);                  // 届くほど1
  col = mix(colA, colB, value);
  col = mix(col, colC, smoothstep(0.06, 0.02, abs(uv.y - value)) * 0.8); // 誤差曲線
  disp = vec3(0.0, (tipF.y - 1.0) * 0.05, 0.0);
  float ndl = max(dot(normalize(vNormalW), normalize(vec3(-0.4, 0.8, 0.5))), 0.0);
  gl_FragColor = vec4(col * (0.82 + 0.18 * ndl), 1.0);
}
