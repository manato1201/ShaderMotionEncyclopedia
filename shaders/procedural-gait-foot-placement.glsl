// 手続き的歩行の足配置(GLSL)
// 足の置き場所を石段の高さ関数に合わせて決め、接地中は足を固定して
// 体が進む。off は平地の高さで置く。
// uOn = 1 が技法側、0 が比較側(平地の高さで足が浮く・めり込む)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=64
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uStepHeight; // @default 0.16  石段1段の高さ
uniform float uCount; // @default 64
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float bodyX = -1.55 + ph * 3.1;
  float bodyStep = clamp(floor((bodyX + 2.2) / 0.62), 0.0, 8.0);
  float hipY = bodyStep * uStepHeight + 1.02 + abs(sin(ph * TAU * 4.0)) * 0.045;
  vec3 pos = vec3(0.0, 0.0, 0.0);
  float isStep = 0.0;
  if (u > 0.86) {
    float s = floor((u - 0.86) / 0.14 * 8.999);
    pos = vec3(-2.2 + (s + 0.5) * 0.62, s * uStepHeight + 0.03, 0.45);
    isStep = 1.0;
  } else {
    float leg = u < 0.43 ? 0.0 : 1.0;
    float along = leg < 0.5 ? u / 0.43 : (u - 0.43) / 0.43;
    float legPhase = fract(ph * 4.0 + leg * 0.5);
    float stride = 1.24;
    vec2 foot = vec2(0.0, 0.0);
    if (legPhase < 0.55) {
      float k = legPhase / 0.55;
      float fx = bodyX + stride * (0.5 - k);
      float fh = clamp(floor((fx + 2.2) / 0.62), 0.0, 8.0) * uStepHeight;
      foot = vec2(fx, uOn > 0.5 ? fh : 0.35);
    } else {
      float k = (legPhase - 0.55) / 0.45;
      float xFrom = bodyX - stride * 0.5;
      float xTo = bodyX + stride * 0.5 + stride * 0.55;
      float fx = mix(xFrom, xTo, k);
      float hFrom = clamp(floor((xFrom + 2.2) / 0.62), 0.0, 8.0) * uStepHeight;
      float hTo = clamp(floor((xTo + 2.2) / 0.62), 0.0, 8.0) * uStepHeight;
      float fy = uOn > 0.5 ? mix(hFrom, hTo, k) + sin(k * 3.14159265) * 0.22 : 0.35 + sin(k * 3.14159265) * 0.22;
      foot = vec2(fx, fy);
    }
    vec2 hip = vec2(bodyX, hipY);
    vec2 knee = mix(hip, foot, 0.5) + vec2(0.14, 0.05);
    vec2 p2 = along < 0.5 ? mix(hip, knee, along * 2.0) : mix(knee, foot, along * 2.0 - 1.0);
    pos = vec3(p2.x, p2.y, leg < 0.5 ? 0.16 : -0.16);
  }
  vec3 center = pos;
  float shade = u;
  float pscale = isStep > 0.5 ? 1.3 : 1.0;
  vec3 col = isStep > 0.5 ? vec3(0.42, 0.38, 0.34) : (u < 0.43 ? vec3(0.18, 0.29, 0.42) : vec3(0.32, 0.47, 0.62));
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
