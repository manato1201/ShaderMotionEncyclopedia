// 投げてキャッチを頂点シェーダーで再現する(GLSL)
// 二人がボールを投げ合う。off はボールが地面を転がって往復する。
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
  float x = -1.6; float y = 1.25;
  float starts[2]; starts[0] = 0.4; starts[1] = 2.4;
  for (int i = 0; i < 2; i++) {
    float from = i == 0 ? -1.6 : 1.6;
    float to = -from;
    float u = (t - starts[i]) / 0.9;
    if (u >= 0.0 && u <= 1.0) {
      x = mix(from, to, u);
      y = on > 0.5 ? 1.25 + 1.05 * 4.0 * u * (1.0 - u) : 0.16;
    }
  }
  if (t >= 1.3 && t < 2.4) { x = 1.6; y = on > 0.5 ? 1.25 : 0.16; }
  if (t >= 3.3) { x = -1.6; y = on > 0.5 ? 1.25 : 0.16; }
  return vec3(x, y, 0.0);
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
