// ルートモーションを頂点シェーダーで再現する(GLSL)
// 人物が歩幅どおりに前へ進んで戻ってくる。off はその場で足踏みする。
// uOn = 0 が比較の off。時刻はループで割った余りで使うので、頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uIntensity; // @default 1
varying vec3 vNormal;
varying float vShade;
const float TAU = 6.28318530718;

vec3 motionOffset(float t, float on) {
  float dir = t < 2.0 ? 1.0 : -1.0;
  float local = mod(t, 2.0);
  float x = on > 0.5 ? dir * (-0.9375 + 0.9375 * local) : 0.0;
  float bob = abs(sin(t / 0.8 * TAU)) * 0.045;
  return vec3(x, bob, 0.0);
}

void main() {
  float t = mod(uTime, uLoop);
  vec3 offset = motionOffset(t, uOn) * uIntensity;
  vec3 pos = position + offset;
  vNormal = normalMatrix * normal;
  vShade = clamp(0.35 + length(offset) * 0.35, 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

//== fragment ==
uniform vec3 uColorA; // @default 0.16,0.42,0.48
uniform vec3 uColorB; // @default 0.35,0.75,0.72
varying vec3 vNormal;
varying float vShade;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(uColorA, uColorB, vShade * 0.55);
  gl_FragColor = vec4(base * (0.22 + 0.85 * ndl), 1.0);
}
