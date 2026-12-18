// レンズ歪み補正(樽型に曲がった直線を戻す)(GLSL)
// 半径の3次式 r(1+k1 r^2) の歪みモデル。on は固定点反復で逆写像を
// 解いて標本座標を引き直し、直線を戻す。
// uOn = 1 が技法側、0 が比較側(直線が樽型に曲がっている)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uK1; // @default -0.32  歪み係数k1
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec2 p = (uv - 0.5) * 2.0;
  p.x *= 1.45;
  float r2 = dot(p, p);
  vec2 q = p * (1.0 + uK1 * r2);
  if (uOn > 0.5) {
    q = p;
    for (int k = 0; k < 5; k++) {
      q = p / max(1.0 + uK1 * dot(q, q), 0.25);
    }
  }
  vec2 g = vec2(q.x / 1.45 * 0.5 + 0.5 + 0.04 * sin(ph * TAU), q.y * 0.5 + 0.5); // ゆっくりしたパンで直線の戻りを見せる
  vec2 cell = abs(fract(g * vec2(9.0, 7.0)) - 0.5);
  float lineMask = smoothstep(0.46, 0.50, max(cell.x, cell.y));
  float win = (fract(g.x * 9.0) > 0.25 && fract(g.x * 9.0) < 0.75 && fract(g.y * 7.0) > 0.25 && fract(g.y * 7.0) < 0.75) ? 1.0 : 0.0;
  vec3 col = mix(vec3(0.55, 0.68, 0.85), vec3(0.30, 0.42, 0.60), g.y);
  col = mix(col, vec3(0.82, 0.78, 0.70), (1.0 - smoothstep(-0.02, 0.02, abs(g.y - 0.52) - 0.48)));
  col = mix(col, vec3(0.25, 0.38, 0.55), win * 0.85);
  col = mix(col, vec3(0.16, 0.14, 0.12), lineMask);
  float frame = (1.0 - smoothstep(0.004, 0.012, abs(max(abs(uv.x - 0.5), abs(uv.y - 0.5)) - 0.485)));
  col = mix(col, vec3(0.08, 0.08, 0.10), frame);
  float value = clamp(r2 * 0.5, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
