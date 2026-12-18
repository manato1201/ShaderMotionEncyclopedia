// 持ち物の追従先切替(手から机へ)(GLSL)
// 親子拘束の切替:切替時点のワールド位置から新しい親へのオフセットを
// 求め直すので跳ばない。off は固定オフセットのまま親を替えて跳ぶ。
// uOn = 1 が技法側、0 が比較側(切替の瞬間にカップが跳ぶ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=48
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uSwitchCount; // @default 4  1ループの切替回数
uniform float uCount; // @default 48
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float tt = fract(u * 0.92 + ph);
  vec3 cup = vec3(0.0, 0.0, 0.0);
  for (int passI = 0; passI < 2; passI++) {
    float tUse = passI == 0 ? tt : ph;
    float cyc = fract(tUse * 2.0);
    float handX = mix(-1.55, 1.55, smoothstep(0.08, 0.42, cyc) - smoothstep(0.58, 0.92, cyc));
    vec3 hand = vec3(handX, 1.25 + sin(cyc * TAU * 2.0) * 0.08, 0.0);
    vec3 deskL = vec3(-1.55, 0.78, 0.0);
    vec3 deskR = vec3(1.55, 0.78, 0.0);
    float holding = (cyc > 0.08 && cyc < 0.42) || (cyc > 0.58 && cyc < 0.92) ? 1.0 : 0.0;
    vec3 desk = cyc < 0.5 ? deskR : deskL;
    vec3 parentPos = holding > 0.5 ? hand : desk;
    vec3 fixedOff = vec3(0.0, 0.22, 0.0);
    vec3 cupOff = parentPos + fixedOff;
    vec3 cupOn = cupOff;
    if (holding < 0.5) cupOn = desk + vec3(0.0, 0.14, 0.0);
    if (holding > 0.5) cupOn = hand + vec3(0.0, -0.10, 0.0);
    float blend = smoothstep(0.0, 0.05, min(abs(cyc - 0.08), min(abs(cyc - 0.42), min(abs(cyc - 0.58), abs(cyc - 0.92)))));
    cupOn = mix(cupOff, cupOn, blend);
    vec3 cupPos = mix(cupOff, cupOn, uOn);
    if (passI == 0) cup = cupPos;
    if (passI == 1 && u > 0.96) cup = cupPos + vec3(0.0, 0.55, 0.0);
  }
  vec3 center = cup;
  float shade = u;
  float pscale = u > 0.96 ? 1.6 : 0.75;
  vec3 col = u > 0.96 ? vec3(0.95, 0.60, 0.20) : mix(vec3(0.25, 0.55, 0.85), vec3(0.85, 0.40, 0.35), u);
  vCol = col;
  vShade = shade;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * pscale * 1.35, 1.0);
}

//== fragment ==
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  gl_FragColor = vec4(vCol * (0.35 + 0.75 * ndl) * (0.55 + 0.45 * vShade), 1.0);
}
