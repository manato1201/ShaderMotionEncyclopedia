// 境界のゴム抵抗(GLSL)
// 行き過ぎ量にゴム抵抗の関数 f(x)=(1-1/(cx/d+1))d を掛け、離すと
// 減衰振動で戻る。off は端で急停止する。
// uOn = 1 が技法側、0 が比較側(端で急に止まる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uResistance; // @default 0.55  ゴム抵抗の係数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float drag = 0.0;
  float offset = 0.0;
  if (ph < 0.45) {
    drag = sin(ph / 0.45 * 1.5707963) * 0.85;
    float rb = (1.0 - 1.0 / (drag * uResistance / 1.6 + 1.0)) * 1.6;
    offset = uOn > 0.5 ? rb : 0.0;
  } else {
    float lt = (ph - 0.45) * 6.0;
    float start = (1.0 - 1.0 / (0.85 * uResistance / 1.6 + 1.0)) * 1.6;
    offset = uOn > 0.5 ? start * exp(-lt * 2.6) * cos(lt * 9.0) : 0.0;
  }
  vec3 col = vec3(0.10, 0.11, 0.15);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.27, abs(uv.y - 0.5) - 0.44)));
  col = mix(col, vec3(0.16, 0.17, 0.22), phone);
  float value = offset;
  for (int k = 0; k < 7; k++) {
    float rowY = 0.88 - float(k) * 0.135 - offset * 0.28;
    float row = (1.0 - smoothstep(-0.008, 0.008, max(abs(uv.x - 0.5) - 0.23, abs(uv.y - rowY) - 0.052)));
    vec3 rowCol = k - (k / 2) * 2 == 0 ? vec3(0.91, 0.93, 0.95) : vec3(0.79, 0.84, 0.91);
    col = mix(col, rowCol, row * phone);
    float thumb = (1.0 - smoothstep(-0.006, 0.006, max(abs(uv.x - 0.36) - 0.055, abs(uv.y - rowY) - 0.036)));
    col = mix(col, mix(vec3(0.30, 0.55, 0.85), vec3(0.90, 0.60, 0.30), float(k) / 6.0), thumb * phone);
  }
  float edgeLine = (1.0 - smoothstep(0.002, 0.006, abs(uv.y - 0.945))) * phone;
  col = mix(col, vec3(0.95, 0.65, 0.30), edgeLine * 0.8);
  gl_FragColor = vec4(col, 1.0);
}
