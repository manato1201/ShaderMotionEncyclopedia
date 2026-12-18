// 流れる模様(フローノイズ)(GLSL)
// Perlin勾配ノイズの勾配ベクトルを時間で回転させるフローノイズ。
// 模様がスクロールせずその場で渦を巻く。4オクターブ合成。
// uOn = 1 が技法側、0 が比較側(静止した模様)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uScale; // @default 3  基本周波数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float n = 0.0;
  float amp = 0.55;
  float freq = uScale;
  for (int oct = 0; oct < 4; oct++) {
    vec2 gp = uv * vec2(freq * 1.5, freq) + float(oct) * 17.31;
    vec2 cell = floor(gp);
    vec2 f = gp - cell;
    vec2 sm = f * f * (vec2(3.0, 3.0) - 2.0 * f);
    float cornerV[4];
    for (int c = 0; c < 4; c++) {
      vec2 off = vec2((c == 1 || c == 3) ? 1.0 : 0.0, c >= 2 ? 1.0 : 0.0);
      vec2 cc = cell + off;
      float hash = fract(sin(dot(cc, vec2(127.1, 311.7))) * 43758.5453);
      float ang = hash * TAU + (uOn > 0.5 ? ph * TAU : 0.0);
      vec2 grad = vec2(cos(ang), sin(ang));
      cornerV[c] = dot(grad, f - off);
    }
    float v = mix(mix(cornerV[0], cornerV[1], sm.x), mix(cornerV[2], cornerV[3], sm.x), sm.y);
    n += v * amp;
    amp *= 0.55;
    freq *= 2.03;
  }
  float h = clamp(0.5 + n * 0.85, 0.0, 1.0);
  vec3 col = mix(vec3(0.03, 0.16, 0.30), vec3(0.10, 0.55, 0.68), smoothstep(0.15, 0.55, h));
  col = mix(col, vec3(0.85, 0.96, 0.98), smoothstep(0.68, 0.92, h));
  float value = h;
  gl_FragColor = vec4(col, 1.0);
}
