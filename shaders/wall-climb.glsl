// 壁登りを頂点シェーダーで再現する(GLSL)
// レンガ壁の出っ張りを手足交互に掛けて登り、降りてくる。off は滑り落ちる。
// uOn = 0 が比較の off。時刻はループで割った余りで使うので、頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uIntensity; // @default 1
varying vec3 vNormal;
varying float vShade;
const float TAU = 6.28318530718;

float smooth01(float x) { float t = clamp(x, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 motionOffset(float t, float on) {
  float height;
  if (on > 0.5) {
    float u = t < 3.0 ? t / 3.0 : (t - 3.0) / 3.0;
    height = 1.6 * (t < 3.0 ? smooth01(u) : 1.0 - smooth01(u));
  } else {
    float u = mod(t, 3.0) / 3.0;
    height = u < 0.55 ? 0.55 * smooth01(u / 0.55) : 0.55 * (1.0 - smooth01((u - 0.55) / 0.18));
    height = max(height, 0.0);
  }
  float sway = sin(t / 1.5 * TAU) * 0.05 * on;
  return vec3(sway, height, 0.0);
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
