// まばたきと視線の跳躍(GLSL)
// 注視対象4点への視線移動を0.09秒の跳躍として計算し、まばたきの閉じを
// その中心に重ねる。off は滑らかな追従と区間中央のまばたき。
// uOn = 1 が技法側、0 が比較側(視線が滑らかに流れ、まばたきは別時刻)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uSaccade; // @default 0.09  跳躍にかかる秒数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2(uv.x * 2.0 - 1.0, (uv.y - 0.5) * 1.35);
  float seg = floor(ph * 4.0);
  float lt = fract(ph * 4.0);
  float tgt[4]; tgt[0] = -0.45; tgt[1] = -0.15; tgt[2] = 0.20; tgt[3] = 0.50;
  int si = int(seg);
  int pi = si == 0 ? 3 : si - 1;
  float kJump = smoothstep(0.0, uSaccade, lt);
  float kSmooth = smoothstep(0.0, 0.7, lt);
  float irisX = mix(tgt[pi], tgt[si], uOn > 0.5 ? kJump : kSmooth);
  float blinkCenter = uOn > 0.5 ? uSaccade * 0.5 : 0.5;
  float lid = exp(-pow((lt - blinkCenter) / 0.055, 2.0));
  float dEye = length(vec2(p.x / 0.82, p.y / 0.46)) - 1.0;
  vec3 col = mix(vec3(0.85, 0.62, 0.48), vec3(0.92, 0.72, 0.58), uv.y);
  col = mix(col, vec3(0.97, 0.95, 0.91), (1.0 - smoothstep(-0.03, 0.03, dEye)));
  float dIris = length(p - vec2(irisX, 0.0)) - 0.21;
  col = mix(col, vec3(0.35, 0.22, 0.12), (1.0 - smoothstep(-0.015, 0.015, dIris)));
  float dPupil = length(p - vec2(irisX, 0.0)) - 0.09;
  col = mix(col, vec3(0.05, 0.04, 0.03), (1.0 - smoothstep(-0.010, 0.010, dPupil)));
  col += vec3(0.5, 0.5, 0.5) * (1.0 - smoothstep(0.0, 0.035, length(p - vec2(irisX + 0.07, 0.08))));
  float lidY = mix(0.62, -0.52, lid);
  float lidMask = smoothstep(lidY - 0.03, lidY + 0.03, p.y) * (1.0 - smoothstep(-0.05, 0.10, dEye));
  col = mix(col, vec3(0.88, 0.66, 0.52), lidMask);
  col = mix(col, vec3(0.45, 0.30, 0.20), (1.0 - smoothstep(0.0, 0.025, abs(p.y - lidY))) * (1.0 - smoothstep(-0.05, 0.10, dEye)) * 0.7);
  float value = lid;
  gl_FragColor = vec4(col, 1.0);
}
