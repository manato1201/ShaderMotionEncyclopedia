// IKのポールベクター(肘の向き)(GLSL)
// 肩・手・ポールの平面の中で肘位置を解く。肘はポールの側へ曲がる。
// off はポールなしで肘が真下へ落ちる。
// uOn = 1 が技法側、0 が比較側(肘は下へ落ちるだけ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=48
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uUpper; // @default 0.62  上腕の長さ(m)
uniform float uFore; // @default 0.58  前腕の長さ(m)
uniform float uCount; // @default 48
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  vec3 shoulder = vec3(-0.85, 1.55, 0.0);
  vec3 hand = vec3(0.55 + sin(ph * TAU) * 0.18, 1.05 + cos(ph * TAU) * 0.15, 0.0);
  vec3 pole = vec3(-0.15 + cos(ph * TAU) * 0.85, 0.55 + sin(ph * TAU) * 0.75, 0.55);
  vec3 toHand = hand - shoulder;
  float d = clamp(length(toHand), 0.2, uUpper + uFore - 0.001);
  vec3 dir = toHand / max(length(toHand), 0.00001);
  float a = (uUpper * uUpper - uFore * uFore + d * d) / (2.0 * d);
  float h = sqrt(max(uUpper * uUpper - a * a, 0.0));
  vec3 mid = shoulder + dir * a;
  vec3 poleDir = pole - mid;
  poleDir = poleDir - dir * dot(poleDir, dir);
  vec3 bendDir = normalize(poleDir + vec3(0.0001, 0.0001, 0.0001));
  if (uOn < 0.5) bendDir = normalize(vec3(0.0, -1.0, 0.0) - dir * dot(vec3(0.0, -1.0, 0.0), dir));
  vec3 elbow = mid + bendDir * h;
  vec3 pos = vec3(0.0, 0.0, 0.0);
  float isPole = 0.0;
  if (u > 0.94) { pos = pole; isPole = 1.0; }
  else if (u < 0.47) pos = mix(shoulder, elbow, u / 0.47);
  else pos = mix(elbow, hand, (u - 0.47) / 0.47);
  vec3 center = pos;
  float shade = u;
  float pscale = isPole > 0.5 ? 1.7 : 1.0;
  vec3 col = isPole > 0.5 ? vec3(0.95, 0.65, 0.25) : mix(vec3(0.25, 0.45, 0.75), vec3(0.88, 0.66, 0.50), u);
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
