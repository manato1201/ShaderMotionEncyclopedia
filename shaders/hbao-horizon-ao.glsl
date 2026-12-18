// 隅に溜まる陰(HBAO)(GLSL)
// 各方向へ深度を辿って地平線角度を求め、遮蔽率を推定するHBAO。
// 手続き的な深度場(部屋の隅・棚・家具)に対して計算する。
// uOn = 1 が技法側、0 が比較側(隅まで一様に明るい)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uRadius; // @default 0.16  探索半径(UV)
uniform float uStrength; // @default 1  陰の強さ
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float d0 = 1.0;
  if (uv.x < 0.30) d0 = 0.55;
  if (uv.y > 0.68 && uv.x > 0.45) d0 = 0.62;
  vec2 boxD = abs(uv - vec2(0.72, 0.30)) - vec2(0.16, 0.20);
  if (max(boxD.x, boxD.y) < 0.0) d0 = 0.45;
  float occ = 0.0;
  for (int dirI = 0; dirI < 8; dirI++) {
    float ang = float(dirI) / 8.0 * TAU + ph * 0.4;
    vec2 dir = vec2(cos(ang), sin(ang));
    float horizon = 0.0;
    for (int stepI = 1; stepI <= 6; stepI++) {
      float dist = uRadius * float(stepI) / 6.0;
      vec2 q = uv + dir * dist;
      float ds = 1.0;
      if (q.x < 0.30) ds = 0.55;
      if (q.y > 0.68 && q.x > 0.45) ds = 0.62;
      vec2 bd = abs(q - vec2(0.72, 0.30)) - vec2(0.16, 0.20);
      if (max(bd.x, bd.y) < 0.0) ds = 0.45;
      float elev = atan(max(d0 - ds, 0.0) * 1.4, dist);
      horizon = max(horizon, elev);
    }
    occ += sin(horizon);
  }
  occ /= 8.0;
  float ao = uOn > 0.5 ? clamp(1.0 - occ * 1.15 * uStrength, 0.25, 1.0) : 1.0;
  vec3 base = mix(vec3(0.72, 0.68, 0.62), vec3(0.88, 0.85, 0.80), uv.y);
  if (d0 < 0.6) base *= 0.82;
  float edge = (1.0 - smoothstep(0.002, 0.006, abs(uv.x - 0.30))) + (1.0 - smoothstep(0.002, 0.006, abs(uv.y - 0.68))) * smoothstep(0.45, 0.47, uv.x);
  vec3 col = base * ao;
  col *= 1.0 - clamp(edge, 0.0, 1.0) * 0.25;
  float value = 1.0 - ao;
  gl_FragColor = vec4(col, 1.0);
}
