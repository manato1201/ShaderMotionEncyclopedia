// 折り返す往復ループ(ピンポン)(GLSL)
// 素材の時刻を三角波で折り返すピンポン再生。往路と復路で同じ並びを
// 辿る。off は鋸波で端から端へ跳ぶ。
// uOn = 1 が技法側、0 が比較側(頂上で麓へ跳ぶ)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=64
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
uniform float uTrips; // @default 2   (1 ループの往復数)
uniform float uCount; // @default 64
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float localPh = fract(u * 0.85 + ph);
  float tri = 1.0 - abs(1.0 - 2.0 * fract(localPh * uTrips));
  float saw = fract(localPh * uTrips);
  float s = uOn > 0.5 ? tri : saw;
  float x = mix(-1.9, 1.9, s);
  float y = 0.45 + sin(s * 3.14159265) * 1.25;
  vec3 center = vec3(x, y, 0.0);
  float shade = u;
  float pulse = exp(-pow((fract(u * 0.85 + ph) - 0.5) * 5.0, 2.0));
  float pscale = (u > 0.97 ? 2.2 : 1.30) * (0.80 + pulse * 0.8);
  vec3 col = u > 0.97 ? vec3(0.92, 0.45, 0.25) : mix(vec3(0.30, 0.55, 0.90), vec3(0.95, 0.75, 0.35), pulse);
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
