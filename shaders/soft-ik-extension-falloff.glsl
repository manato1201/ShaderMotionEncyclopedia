// ソフトIK(伸び切りの緩和)(GLSL)
// 2ボーンIKの到達距離を、伸び切り付近で滑らかに圧縮するソフトIK。
// 肘の曲がりが残ったまま届く。off はそのまま解いて伸び切る。
// uOn = 1 が技法側、0 が比較側(伸び切る瞬間にカクつく)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=36
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uSoftness; // @default 0.18  圧縮が始まる余裕
uniform float uCount; // @default 36
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  vec2 shoulder = vec2(-0.95, 1.45);
  float reach = 0.55 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.25;
  vec2 target = vec2(-0.95 + reach, 1.45 + sin(ph * TAU) * 0.18);
  float l1 = 0.78;
  float l2 = 0.74;
  vec2 toT = target - shoulder;
  float dRaw = length(toT);
  vec2 dir = toT / max(dRaw, 0.00001);
  float maxD = l1 + l2;
  float d = min(dRaw, maxD);
  if (uOn > 0.5) {
    float start = maxD - uSoftness;
    if (dRaw > start) {
      float x = (dRaw - start) / uSoftness;
      d = start + uSoftness * (1.0 - exp(-x)) / (1.0 - exp(-1.0)) * 0.92;
    }
  }
  vec2 hand = shoulder + dir * d;
  float cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * max(d, 0.00001)), -1.0, 1.0);
  float angA = acos(cosA);
  float baseAng = atan(dir.y, dir.x);
  vec2 elbow = shoulder + vec2(cos(baseAng - angA), sin(baseAng - angA)) * l1;
  vec2 pos = vec2(0.0, 0.0);
  float isTarget = 0.0;
  if (u > 0.94) { pos = target; isTarget = 1.0; }
  else if (u < 0.47) pos = mix(shoulder, elbow, u / 0.47);
  else pos = mix(elbow, hand, (u - 0.47) / 0.47);
  vec3 center = vec3(pos.x, pos.y, 0.0);
  float shade = u;
  float pscale = isTarget > 0.5 ? 1.7 : 1.0;
  vec3 col = isTarget > 0.5 ? vec3(0.80, 0.20, 0.16) : mix(vec3(0.22, 0.42, 0.65), vec3(0.88, 0.66, 0.50), u);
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
