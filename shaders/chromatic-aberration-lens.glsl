// レンズの色収差(輪郭の色にじみ)(GLSL)
// 色ごとに倍率が違うため、R/G/Bを半径に比例してずらして標本化する。
// 中心ではずれ0、周辺ほど色の縁が出る。
// uOn = 1 が技法側、0 が比較側(色のにじまない輪郭)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uShift; // @default 0.018  周辺での色ずれ量
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 col = vec3(0.0, 0.0, 0.0);
  for (int ch = 0; ch < 3; ch++) {
    float scale = 1.0 + (float(ch) - 1.0) * uShift * uOn;
    vec2 q = (uv - 0.5) * scale + 0.5;
    vec3 scene = mix(vec3(0.55, 0.72, 0.92), vec3(0.85, 0.90, 0.97), q.y);
    float ridge = 0.50 + 0.16 * sin(q.x * 8.0 + 1.0);
    if (q.y < ridge) scene = mix(vec3(0.18, 0.40, 0.26), vec3(0.45, 0.65, 0.38), q.y);
    float tower = abs(q.x - 0.68) < 0.045 && q.y > 0.30 && q.y < 0.86 ? 1.0 : 0.0;
    if (tower > 0.5) scene = vec3(0.88, 0.84, 0.76);
    float lamp = length(vec2((q.x - 0.68) * 1.55, q.y - 0.90)) < 0.045 ? 1.0 : 0.0;
    if (lamp > 0.5) scene = vec3(1.0, 0.85, 0.50);
    float bars = abs(fract(q.x * 14.0) - 0.5) > 0.44 && q.y < 0.34 ? 1.0 : 0.0;
    if (bars > 0.5) scene = vec3(0.14, 0.14, 0.16);
    if (ch == 0) col.x = scene.x;
    if (ch == 1) col.y = scene.y;
    if (ch == 2) col.z = scene.z;
  }
  float r = length(uv - 0.5) * 2.0;
  float value = r * uOn;
  gl_FragColor = vec4(col, 1.0);
}
