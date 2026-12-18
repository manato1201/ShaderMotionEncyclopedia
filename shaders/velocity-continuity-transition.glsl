// 速度を保つマッチ遷移(GLSL)
// 放物線の位置・速度をカットの前後で連続させる。背景だけが替わる。
// off はカットで水平速度を反転・増幅する。
// uOn = 1 が技法側、0 が比較側(カットで速度が跳んで切れる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uSpeedX; // @default 3.1  水平速度
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float tSec = ph * 4.0;
  float night = tSec >= 2.0 ? 1.0 : 0.0;
  vec3 col = mix(mix(vec3(0.55, 0.78, 0.92), vec3(0.85, 0.92, 0.98), uv.y),
                 mix(vec3(0.05, 0.07, 0.16), vec3(0.12, 0.16, 0.32), uv.y), night);
  float ground = (1.0 - smoothstep(0.19, 0.20, uv.y));
  col = mix(col, mix(vec3(0.35, 0.60, 0.35), vec3(0.16, 0.17, 0.22), night), ground);
  float value = 0.0;
  for (int k = 8; k >= 0; k--) {
    float bt = tSec - float(k) * 0.09;
    float lt = bt - floor(bt / 4.0) * 4.0;
    float segT = fract(lt);
    float by = 0.24 + 0.52 * 4.0 * segT * (1.0 - segT);
    float bx = 0.08 + uSpeedX * 0.068 * lt;
    if (uOn < 0.5 && lt >= 2.0) {
      float after = lt - 2.0;
      bx = 0.08 + uSpeedX * 0.068 * 2.0 - uSpeedX * 0.05 * after;
      float seg2 = fract(2.0 + after * 1.6);
      by = 0.24 + 0.52 * 4.0 * seg2 * (1.0 - seg2);
    }
    float d = length(vec2((uv.x - bx) * 1.55, uv.y - by)) - (k == 0 ? 0.055 : 0.040);
    float mask = (1.0 - smoothstep(-0.012, 0.012, d));
    vec3 ballCol = k == 0 ? vec3(0.88, 0.32, 0.26) : vec3(0.95, 0.62, 0.35);
    col = mix(col, ballCol, mask * (k == 0 ? 1.0 : 0.45));
    if (k == 0) value = mask;
  }
  gl_FragColor = vec4(col, 1.0);
}
