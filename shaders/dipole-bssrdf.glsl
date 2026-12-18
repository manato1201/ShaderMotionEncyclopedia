// 皮膚の表面下散乱(SSS)(GLSL)
// 双極子近似の拡散プロファイルRd(r)で明暗境界をぼかし、薄い部分の
// 透過を加える。境界が赤くにじむのがSSSの芯。
// uOn = 1 が技法側、0 が比較側(境界のはっきりした陰影)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uScatter; // @default 2.4  散乱距離(mm)
uniform float uWrap; // @default 0.55  ラップ量
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = vec2((uv.x - 0.42) * 1.55, uv.y - 0.52);
  float r2 = dot(p, p);
  float sphere = (1.0 - smoothstep(0.40, 0.42, sqrt(r2)));
  vec3 nrm = vec3(p.x / 0.42, p.y / 0.42, sqrt(max(1.0 - r2 / 0.1764, 0.0)));
  float lightAng = sin(ph * TAU) * 0.7;
  vec3 lightDir = normalize(vec3(sin(lightAng) - 0.55, 0.45, 0.75));
  float ndl = dot(nrm, lightDir);
  float wrapDiff = clamp((ndl + uWrap) / (1.0 + uWrap), 0.0, 1.0);
  float sigma = uScatter * 0.16;
  float profile = exp(-abs(ndl) / max(sigma, 0.01)) * 0.5;
  float diffuse = uOn > 0.5 ? wrapDiff : clamp(ndl, 0.0, 1.0);
  vec3 skin = vec3(0.92, 0.68, 0.55);
  vec3 col = mix(vec3(0.10, 0.11, 0.16), vec3(0.22, 0.24, 0.32), uv.y);
  vec3 lit = skin * (0.16 + 0.95 * diffuse);
  lit += vec3(0.75, 0.22, 0.14) * profile * uOn * 0.55;
  col = mix(col, lit, sphere);
  vec2 earP = vec2((uv.x - 0.80) * 1.55, uv.y - 0.55);
  float ear = (1.0 - smoothstep(0.14, 0.16, length(vec2(earP.x / 0.55, earP.y))));
  float transmit = uOn > 0.5 ? exp(-0.35 / max(sigma, 0.01)) : 0.0;
  vec3 earCol = skin * (0.25 + 0.55 * clamp(ndl, 0.0, 1.0)) + vec3(0.85, 0.25, 0.16) * transmit * 1.4;
  col = mix(col, earCol, ear);
  float value = profile * uOn;
  gl_FragColor = vec4(col, 1.0);
}
