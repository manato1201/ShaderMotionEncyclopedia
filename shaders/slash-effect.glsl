// スラッシュエフェクトを頂点シェーダーで再現する(GLSL)
// 人物が藁人形へ剣を振り下ろし、光の軌跡と火花が出る。off は振りだけ。
// uOn = 0 が比較の off。時刻はループで割った余りで使うので、頭と尻が一致する。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop; // @default 3
uniform float uOn; // @default 1
uniform float uIntensity; // @default 1
varying vec3 vNormal;
varying float vShade;
const float TAU = 6.28318530718;

float smooth01(float x) { float t = clamp(x, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 motionOffset(float t, float on) {
  float arm;
  if (t < 0.9) arm = -0.3 - smooth01(t / 0.9) * 2.2;
  else if (t < 1.25) { float u = (t - 0.9) / 0.35; arm = -2.5 + u * u * 3.1; }
  else arm = 0.6 - smooth01((t - 1.25) / 1.2) * 0.9;
  float arcAge = t - 0.9;
  float arc = (on > 0.5 && arcAge >= 0.0 && arcAge < 0.8)
    ? sin(clamp(arcAge / 0.8, 0.0, 1.0) * 3.14159265) : 0.0;
  return vec3(sin(arm) * 0.8, cos(arm) * 0.8 + arc * 0.6, arc);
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
