// 歩行の足裏ローリング(踵から爪先へ)(GLSL)
// 接地した足の支点が踵→足裏→爪先へ移り、ベルト速度で足が運ばれる。
// off は足首回転だけで爪先が滑る。
// uOn = 1 が技法側、0 が比較側(足首だけで回して爪先が滑る)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=48
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uBeltSpeed; // @default 1.1  ベルト速度
uniform float uCount; // @default 48
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float gait = fract(ph * 2.0);
  float stanceK = gait < 0.6 ? gait / 0.6 : 0.0;
  float swingK = gait >= 0.6 ? (gait - 0.6) / 0.4 : 0.0;
  float footX = 0.0;
  float pitch = 0.0;
  float lift = 0.0;
  if (gait < 0.6) {
    footX = mix(0.55, -0.55, stanceK);
    pitch = uOn > 0.5 ? mix(0.42, -0.63, stanceK) : sin(stanceK * 3.14159265) * 0.35;
  } else {
    footX = mix(-0.55, 0.55, swingK);
    lift = sin(swingK * 3.14159265) * 0.30;
    pitch = mix(-0.63, 0.42, swingK) * (uOn > 0.5 ? 1.0 : 0.4);
  }
  float beltShift = fract(ph * uBeltSpeed * 0.5);
  vec3 pos = vec3(0.0, 0.0, 0.0);
  float isBelt = 0.0;
  float isPivot = 0.0;
  if (u > 0.80) {
    float s = (u - 0.80) / 0.20;
    float bx = fract(s + beltShift) * 3.4 - 1.7;
    pos = vec3(bx, 0.16, 0.38);
    isBelt = 1.0;
  } else if (u > 0.74) {
    pos = vec3(footX + (stanceK - 0.5) * 0.72, 0.20, 0.0);
    isPivot = 1.0;
  } else if (u < 0.42) {
    float s = u / 0.42;
    vec2 local = vec2((s - 0.5) * 0.72, 0.06);
    pos = vec3(footX + local.x * cos(pitch) - local.y * sin(pitch),
               0.18 + lift + local.x * sin(pitch) + local.y * cos(pitch), 0.0);
  } else {
    float s = (u - 0.42) / 0.32;
    vec2 ankle = vec2(footX - 0.18 * cos(pitch), 0.30 + lift);
    pos = vec3(ankle.x + sin(s * 0.45) * 0.35, ankle.y + s * 1.0, 0.0);
  }
  vec3 center = pos;
  float shade = u;
  float pscale = isPivot > 0.5 ? 1.7 : 1.0;
  vec3 col = isPivot > 0.5 ? vec3(0.95, 0.76, 0.30) : (isBelt > 0.5 ? vec3(0.30, 0.32, 0.38) : (u < 0.42 ? vec3(0.70, 0.23, 0.18) : vec3(0.25, 0.45, 0.70)));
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
