// 曲線を等速で進む(弧長パラメータ化)(GLSL)
// 曲線を64分割して累積弧長表を作り、目標弧長から媒介変数を逆引きする。
// マーカーは等時間間隔の位置で、on では等間隔、off では詰まりと開きが出る。
// uOn = 1 が技法側、0 が比較側(媒介変数のまま進み速度が波打つ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=27
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uSegments; // @default 64  弧長表の分割数
uniform float uCount; // @default 27
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float uu = fract(u + ph);
  vec3 p0 = vec3(-2.2, 0.95, 0.75);
  float total = 0.0;
  vec3 prev = p0;
  for (int k = 1; k <= 64; k++) {
    float ss = float(k) / 64.0;
    vec3 pp = vec3((ss - 0.5) * 4.4, 0.95 + sin(ss * TAU * 2.0) * 0.42 * (0.35 + 0.65 * ss), cos(ss * TAU) * 0.75);
    total += distance(pp, prev);
    prev = pp;
  }
  float target = uu * total;
  float cum = 0.0;
  float found = 0.0;
  vec3 centerArc = p0;
  prev = p0;
  for (int k = 1; k <= 64; k++) {
    float ss = float(k) / 64.0;
    vec3 pp = vec3((ss - 0.5) * 4.4, 0.95 + sin(ss * TAU * 2.0) * 0.42 * (0.35 + 0.65 * ss), cos(ss * TAU) * 0.75);
    float seg = distance(pp, prev);
    if (found < 0.5 && cum + seg >= target) {
      centerArc = mix(prev, pp, (target - cum) / max(seg, 0.00001));
      found = 1.0;
    }
    cum += seg;
    prev = pp;
  }
  vec3 centerRaw = vec3((uu - 0.5) * 4.4, 0.95 + sin(uu * TAU * 2.0) * 0.42 * (0.35 + 0.65 * uu), cos(uu * TAU) * 0.75);
  vec3 center = mix(centerRaw, centerArc, uOn);
  float shade = u;
  float pscale = 1.0 + (u < 0.01 ? 1.3 : 0.0);
  vec3 col = mix(vec3(0.16, 0.45, 0.85), vec3(0.95, 0.55, 0.18), u);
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
