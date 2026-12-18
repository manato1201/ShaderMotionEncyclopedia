// 細い格子でも崩れない硬い影(シャドウレイ)(GLSL)
// 着色点から光源へシャドウレイを飛ばし、格子・球の距離場で遮蔽を
// 直接調べる。影の縁は解像度に依存せず硬い。
// uOn = 1 が技法側、0 が比較側(遮蔽を調べず影が消える)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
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
uniform float uLightAngle; // @default 0.6  光源の向きの振れ
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  vec3 ro = vec3(0.0, 1.35, 4.6);
  vec3 rd = normalize(vec3((uv.x - 0.5) * 1.8, (uv.y - 0.5) * 1.1 - 0.18, -1.35));
  vec3 lightPos = vec3(sin(ph * TAU) * 2.2 * uLightAngle, 3.2, 1.6);
  float tHit = 0.0;
  float hitKind = 0.0;
  for (int k = 0; k < 90; k++) {
    vec3 q = ro + rd * tHit;
    float dGround = q.y;
    float dFigure = length(q - vec3(0.85, 0.62, -0.7)) - 0.62;
    vec3 barQ = vec3(q.x - floor(q.x / 0.42 + 0.5) * 0.42, q.y - 1.05, q.z + 0.15);
    float dBarsV = length(max(abs(barQ) - vec3(0.035, 1.05, 0.035), vec3(0.0, 0.0, 0.0)));
    vec3 barQ2 = vec3(q.x, q.y - floor(q.y / 0.42 + 0.5) * 0.42, q.z + 0.15);
    float dBarsH = length(max(abs(barQ2) - vec3(2.4, 0.035, 0.035), vec3(0.0, 0.0, 0.0)));
    float dBars = min(dBarsV, dBarsH);
    float d = min(dGround, min(dFigure, dBars));
    if (d < 0.002) {
      hitKind = d == dGround ? 1.0 : (d == dFigure ? 2.0 : 3.0);
      break;
    }
    tHit += max(d * 0.85, 0.005);
    if (tHit > 14.0) break;
  }
  vec3 col = mix(vec3(0.55, 0.68, 0.85), vec3(0.82, 0.88, 0.95), uv.y);
  float value = 0.0;
  if (hitKind > 0.5) {
    vec3 q = ro + rd * tHit;
    vec3 nrm = vec3(0.0, 1.0, 0.0);
    vec3 base = vec3(0.62, 0.60, 0.56);
    if (hitKind > 1.5 && hitKind < 2.5) { nrm = normalize(q - vec3(0.85, 0.62, -0.7)); base = vec3(0.80, 0.45, 0.35); }
    if (hitKind > 2.5) { nrm = vec3(0.0, 0.0, 1.0); base = vec3(0.25, 0.27, 0.32); }
    vec3 toLight = lightPos - q;
    float lightDist = length(toLight);
    vec3 ldir = toLight / lightDist;
    float shadow = 1.0;
    if (uOn > 0.5) {
      float ts = 0.03;
      for (int k = 0; k < 64; k++) {
        vec3 sq = q + nrm * 0.01 + ldir * ts;
        float dFigure = length(sq - vec3(0.85, 0.62, -0.7)) - 0.62;
        vec3 barQ = vec3(sq.x - floor(sq.x / 0.42 + 0.5) * 0.42, sq.y - 1.05, sq.z + 0.15);
        float dBarsV = length(max(abs(barQ) - vec3(0.035, 1.05, 0.035), vec3(0.0, 0.0, 0.0)));
        vec3 barQ2 = vec3(sq.x, sq.y - floor(sq.y / 0.42 + 0.5) * 0.42, sq.z + 0.15);
        float dBarsH = length(max(abs(barQ2) - vec3(2.4, 0.035, 0.035), vec3(0.0, 0.0, 0.0)));
        float d = min(dFigure, min(dBarsV, dBarsH));
        if (d < 0.002) { shadow = 0.0; break; }
        ts += max(d * 0.85, 0.006);
        if (ts > lightDist) break;
      }
    }
    float ndl = max(dot(nrm, ldir), 0.0);
    col = base * (0.22 + 0.95 * ndl * shadow);
    value = shadow;
  }
  gl_FragColor = vec4(col, 1.0);
}
