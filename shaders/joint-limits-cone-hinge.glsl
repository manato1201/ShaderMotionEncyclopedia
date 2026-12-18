// 肘が逆に曲がらない関節制限(GLSL)
// 2ボーンIKの肘角度に下限0°を課し、不足分を肩の回転で補う。
// off は制限なしで肘が逆向きに折れる。
// uOn = 1 が技法側、0 が比較側(肘が逆に折れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=48
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uLimitDeg; // @default 0  肘の角度の下限(度)
uniform float uCount; // @default 48
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  vec2 shoulder = vec2(-0.95, 1.35);
  float reach = 0.65 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.15;
  vec2 target = vec2(-0.95 + reach, 1.35 + sin(ph * TAU) * 0.30);
  float l1 = 0.72;
  float l2 = 0.68;
  vec2 toT = target - shoulder;
  float d = clamp(length(toT), 0.2, l1 + l2 - 0.001);
  vec2 dir = toT / max(length(toT), 0.00001);
  float cosElbow = clamp((l1 * l1 + l2 * l2 - d * d) / (2.0 * l1 * l2), -1.0, 1.0);
  float elbowInterior = acos(cosElbow);
  float bend = 3.14159265 - elbowInterior;
  float bendSigned = uOn > 0.5 ? max(bend, uLimitDeg * 0.01745329) : -bend * 0.85;
  float cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0);
  float angA = acos(cosA);
  float baseAng = atan(dir.y, dir.x);
  float shoulderComp = uOn > 0.5 ? 0.0 : angA * 1.6;
  vec2 elbow = shoulder + vec2(cos(baseAng - angA + shoulderComp), sin(baseAng - angA + shoulderComp)) * l1;
  float foreAng = baseAng - angA + shoulderComp + bendSigned;
  vec2 hand = elbow + vec2(cos(foreAng), sin(foreAng)) * l2;
  if (uOn > 0.5) hand = shoulder + dir * d;
  vec2 pos = vec2(0.0, 0.0);
  float isTarget = 0.0;
  if (u > 0.94) { pos = target; isTarget = 1.0; }
  else if (u < 0.47) pos = mix(shoulder, elbow, u / 0.47);
  else pos = mix(elbow, hand, (u - 0.47) / 0.47);
  vec3 center = vec3(pos.x, pos.y, 0.0);
  float shade = u;
  float pscale = isTarget > 0.5 ? 1.6 : 1.0;
  vec3 col = isTarget > 0.5 ? vec3(0.95, 0.65, 0.25) : mix(vec3(0.25, 0.45, 0.75), vec3(0.88, 0.66, 0.50), u);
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
