// 雲の白さと太陽の暈(GLSL)
// Henyey-Greenstein位相関数(g=0.85)で前方散乱の暈を計算し、雲は
// 波長によらない白、空はレイリー的な青に分ける。off は等方散乱のみ。
// uOn = 1 が技法側、0 が比較側(青灰色の雲・暈なし)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
uniform float uG; // @default 0.85  前方散乱の強さg
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2(uv.x * 1.7, uv.y);
  vec2 sun = vec2(0.52, 0.78);
  vec2 toSun = sun - p;
  float cosTheta = clamp(1.0 - length(toSun) * 0.85, -1.0, 1.0);
  float g = uOn > 0.5 ? uG : 0.0;
  float denom = 1.0 + g * g - 2.0 * g * cosTheta;
  float phaseFn = (1.0 - g * g) / (12.5663706 * pow(max(denom, 0.0001), 1.5));
  vec3 col = mix(vec3(0.62, 0.76, 0.90), vec3(0.22, 0.45, 0.78), uv.y);
  col += vec3(1.0, 0.88, 0.60) * clamp(phaseFn * 0.55, 0.0, 0.85);
  col += vec3(1.0, 0.95, 0.80) * (1.0 - smoothstep(0.035, 0.055, length(toSun)));
  float cloud = 0.0;
  for (int k = 0; k < 5; k++) {
    vec2 cc = vec2(0.18 + float(k) * 0.34 + 0.05 * sin(ph * TAU + float(k) * 1.7), 0.34 + 0.13 * sin(float(k) * 2.3));
    float d = length(vec2((p.x - cc.x) / 0.30, (p.y - cc.y) / 0.13));
    cloud = max(cloud, (1.0 - smoothstep(0.55, 1.0, d)));
  }
  vec3 cloudCol = uOn > 0.5 ? vec3(0.97, 0.98, 0.99) : vec3(0.45, 0.53, 0.64);
  float shade = 0.82 + 0.18 * uv.y;
  col = mix(col, cloudCol * shade, cloud * 0.92);
  float value = clamp(phaseFn * 0.4, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
