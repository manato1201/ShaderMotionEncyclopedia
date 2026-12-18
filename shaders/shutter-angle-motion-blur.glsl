// シャッター角とモーションブラー(GLSL)
// 露光時間=シャッター角/360×フレーム間隔の間に進んだ位置を標本化して
// 重ねる。像は進行方向の後方へ伸びる。
// uOn = 1 が技法側、0 が比較側(瞬間露光で像が止まる)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=60
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uShutterDeg; // @default 270  シャッター角(度)
uniform float uFps; // @default 24  フレームレート
uniform float uCount; // @default 60
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float exposure = uShutterDeg / 360.0 / uFps;
  float ghost = floor(u * 6.0);
  float along = fract(u * 6.0);
  float tNow = ph * 4.0;
  float speed = 2.6;
  float carX = -2.0 + fract(tNow * 0.42) * 4.0;
  float back = uOn > 0.5 ? ghost / 5.0 * exposure * speed * 3.2 : 0.0;
  vec2 body = vec2(carX - back + (along - 0.5) * 0.95, 0.72 + sin(along * 3.14159265) * 0.30);
  if (along > 0.82) body.y = 0.48;
  vec3 center = vec3(body.x, body.y, 0.0);
  float shade = 1.0 - ghost / 6.0;
  float pscale = ghost < 0.5 ? 1.25 : 1.05;
  vec3 col = mix(vec3(0.85, 0.30, 0.25), vec3(0.95, 0.60, 0.40), ghost / 5.0);
  vCol = col;
  vShade = shade;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * pscale * 1.35, 1.0);
}

//== fragment ==
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  gl_FragColor = vec4(vCol * (0.35 + 0.75 * ndl) * (0.55 + 0.45 * vShade), 1.0);
}
