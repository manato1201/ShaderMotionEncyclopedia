// 押した瞬間の反応(即時フィードバック)(GLSL)
// 押下16ms以内の受理反応(沈み・波紋)と、3秒の処理完了通知を分ける。
// off は完了まで何も返らない。
// uOn = 1 が技法側、0 が比較側(完了まで無反応)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uProcessSec; // @default 3  処理にかかる秒数
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float tSec = ph * 6.0;
  float pressT = 0.6;
  float since = tSec - pressT;
  float ack = uOn > 0.5 ? exp(-max(since, 0.0) * 6.0) * (since >= 0.0 ? 1.0 : 0.0) : 0.0;
  float processing = since > 0.0 && since < uProcessSec ? 1.0 : 0.0;
  float progress = clamp(since / uProcessSec, 0.0, 1.0);
  float done = since >= uProcessSec ? 1.0 : 0.0;
  vec3 col = vec3(0.12, 0.13, 0.18);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.26, abs(uv.y - 0.5) - 0.42)));
  col = mix(col, vec3(0.94, 0.95, 0.97), phone);
  float sink = ack * 0.012;
  vec2 btnC = vec2(0.5, 0.34 - sink);
  float btn = (1.0 - smoothstep(-0.010, 0.010, max(abs(uv.x - btnC.x) - 0.17, abs(uv.y - btnC.y) - 0.055)));
  vec3 btnCol = mix(vec3(0.16, 0.45, 0.85), vec3(0.20, 0.70, 0.40), done);
  btnCol *= 1.0 - ack * 0.25;
  col = mix(col, btnCol, btn * phone);
  float rippleR = max(since, 0.0) * 0.55;
  float ripple = exp(-pow((length(vec2((uv.x - 0.5) * 1.5, uv.y - 0.34)) - rippleR) * 28.0, 2.0)) * ack;
  col += vec3(0.4, 0.7, 1.0) * ripple * phone;
  float barBg = (1.0 - smoothstep(-0.006, 0.006, max(abs(uv.x - 0.5) - 0.17, abs(uv.y - 0.52) - 0.016)));
  col = mix(col, vec3(0.82, 0.84, 0.88), barBg * phone);
  float barFill = barBg * (1.0 - smoothstep(-0.01, 0.0, uv.x - (0.33 + progress * 0.34)));
  col = mix(col, vec3(0.16, 0.45, 0.85), barFill * phone * max(processing, done) * (uOn > 0.5 ? 1.0 : done));
  float check = 0.0;
  vec2 cp = vec2((uv.x - 0.5) * 1.5, uv.y - 0.68);
  check = (1.0 - smoothstep(0.006, 0.016, abs(length(cp) - 0.07))) * done;
  col = mix(col, vec3(0.20, 0.70, 0.40), check * phone);
  float value = ack + progress * 0.5;
  gl_FragColor = vec4(col, 1.0);
}
