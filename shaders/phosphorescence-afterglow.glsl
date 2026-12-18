// 蓄光(消灯後の残光)(GLSL)
// 充電中は明るく、消灯後は exp(-t/τ) で指数減衰する残光。
// 星・月・石の形はSDFで切り抜く。
// uOn = 1 が技法側、0 が比較側(消灯で即座に暗い)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uTau; // @default 1.05  残光の時定数(秒)
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2((uv.x - 0.5) * 1.8, uv.y * 1.4 - 0.1);
  float tSec = ph * 4.0;
  float lightsOn = tSec < 1.25 ? 1.0 : 0.0;
  float after = max(tSec - 1.25, 0.0);
  float glow = uOn > 0.5 ? exp(-after / uTau) : 0.0;
  float star = 10.0;
  for (int k = 0; k < 6; k++) {
    vec2 sc = vec2(-0.72 + float(k) * 0.29, 0.92 + 0.16 * sin(float(k) * 2.4));
    vec2 sp = p - sc;
    float ang = atan(sp.y, sp.x);
    float rr = length(sp);
    float starR = 0.085 * (0.62 + 0.38 * cos(ang * 5.0));
    star = min(star, rr - starR);
  }
  float moon = max(length(p - vec2(0.55, 0.55)) - 0.20, -(length(p - vec2(0.66, 0.62)) - 0.17));
  float stones = 10.0;
  for (int k = 0; k < 8; k++) {
    vec2 sc = vec2(-0.78 + float(k) * 0.22, 0.10 + 0.03 * sin(float(k) * 3.1));
    stones = min(stones, length(vec2((p.x - sc.x) * 1.4, p.y - sc.y)) - 0.075);
  }
  float shape = min(min(star, moon), stones);
  float mask = (1.0 - smoothstep(-0.012, 0.012, shape));
  vec3 room = mix(vec3(0.55, 0.58, 0.66), vec3(0.78, 0.80, 0.86), uv.y);
  vec3 dark = vec3(0.03, 0.04, 0.08);
  vec3 col = mix(dark, room, lightsOn);
  vec3 phosphor = vec3(0.45, 0.95, 0.55);
  col = mix(col, phosphor * (0.25 + 0.75 * lightsOn), mask * max(lightsOn, glow));
  col += phosphor * exp(-max(shape, 0.0) * 7.0) * glow * (1.0 - lightsOn) * 0.55;
  float value = mask * glow;
  gl_FragColor = vec4(col, 1.0);
}
