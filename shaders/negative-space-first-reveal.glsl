// 空白のシルエットで先に見せる出現(GLSL)
// 人物形の穴(シルエットSDF)から光が漏れて輪郭を先に示し、1.2秒後に
// 実体が重なって現れる。off は穴なしで実体だけが現れる。
// uOn = 1 が技法側、0 が比較側(実体が直接現れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLeadSec; // @default 1.2  輪郭が先行する秒数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2((uv.x - 0.5) * 1.8, uv.y * 1.5 - 0.12);
  float tSec = ph * 4.0;
  float dHead = length(p - vec2(0.0, 1.08)) - 0.17;
  vec2 pa = p - vec2(0.0, 0.88);
  vec2 ba = vec2(0.0, -0.78);
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float dBody = length(pa - ba * h) - 0.24;
  float dSil = min(dHead, dBody);
  float hole = (1.0 - smoothstep(-0.015, 0.015, dSil));
  float glow = exp(-max(dSil, 0.0) * 9.0);
  float holeOn = uOn > 0.5 ? smoothstep(0.0, 0.35, tSec) * (1.0 - smoothstep(2.6, 3.4, tSec)) : 0.0;
  float bodyOn = uOn > 0.5 ? smoothstep(uLeadSec, uLeadSec + 0.5, tSec) : smoothstep(0.3, 0.8, tSec);
  bodyOn *= 1.0 - smoothstep(3.5, 3.95, tSec);
  vec3 col = mix(vec3(0.16, 0.15, 0.20), vec3(0.30, 0.28, 0.36), uv.y);
  col += vec3(1.0, 0.82, 0.50) * glow * holeOn * 0.75;
  col = mix(col, vec3(1.0, 0.90, 0.66), hole * holeOn * (1.0 - bodyOn));
  vec3 figure = mix(vec3(0.18, 0.30, 0.52), vec3(0.85, 0.45, 0.30), smoothstep(0.75, 0.95, p.y));
  col = mix(col, figure, hole * bodyOn);
  float value = holeOn * (1.0 - bodyOn) + bodyOn * 0.5;
  gl_FragColor = vec4(col, 1.0);
}
