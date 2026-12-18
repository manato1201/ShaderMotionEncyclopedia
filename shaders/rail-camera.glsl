// レールカメラを頂点シェーダーで再現する(GLSL)
// 柱並木の間をカメラがレールに沿って進み、人物へ寄る。off は固定カメラ。
// uOn = 0 が比較の off。時刻はループで割った余りで使うので、頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uIntensity; // @default 1
varying vec3 vNormal;
varying float vShade;
const float TAU = 6.28318530718;

float easeInOut(float x) {
  float t = clamp(x, 0.0, 1.0);
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
}
vec3 motionOffset(float t, float on) {
  float tri = t < 4.0 ? t / 4.0 : 1.0 - (t - 4.0) / 4.0;
  float u = on > 0.5 ? easeInOut(tri) : 0.0;
  float radius = mix(5.2, 3.4, u);
  float a = radians(mix(-35.0, 35.0, u));
  return vec3(sin(a) * radius, mix(2.6, 1.7, u), cos(a) * radius);
}

void main() {
  float t = mod(uTime, uLoop);
  vec3 offset = motionOffset(t, uOn) * uIntensity;
  vec3 pos = position + (offset - motionOffset(0.0, uOn) * uIntensity) * 0.25; // 始点からの相対移動を縮小して舞台に収める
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
