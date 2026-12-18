// タイムストップを頂点シェーダーで再現する(GLSL)
// 落ちる球と羽根が空中で止まり、色が冷たく沈んでから再開する。off は落ち続ける。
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
  float y;
  if (on > 0.5) {
    if (t < 1.2) { float u = t / 1.2; y = 2.9 - 1.2 * u * u; }
    else if (t < 3.4) y = 1.7;
    else if (t < 4.8) {
      float u = (t - 3.4) / 1.4;
      if (u < 0.55) { float v = u / 0.55; y = 1.7 - 1.35 * v * v; }
      else { float v = (u - 0.55) / 0.45; y = 0.35 + abs(sin(v * 3.14159265 * 2.0)) * 0.35 * (1.0 - v); }
    } else y = 0.35 + 2.55 * smooth01((t - 4.8) / 1.2);
  } else {
    if (t < 1.7) { float u = t / 1.7; y = 2.9 - 2.55 * u * u; }
    else if (t < 4.8) { float u = (t - 1.7) / 3.1; y = 0.35 + abs(sin(u * 3.14159265 * 3.0)) * 0.45 * (1.0 - u); }
    else y = 0.35 + 2.55 * smooth01((t - 4.8) / 1.2);
  }
  float cold = (on > 0.5 && t >= 1.2 && t < 3.4) ? 1.0 : 0.0;
  return vec3(0.0, y, cold);
}

void main() {
  float t = mod(uTime, uLoop);
  vec3 offset = motionOffset(t, uOn) * uIntensity;
  // offset.y は球の高さ(0.35..2.9)、offset.z は冷たさ。舞台に収まるよう高さだけを写す
  vec3 pos = position + vec3(0.0, (offset.y - 1.7) * 0.55, 0.0);
  vNormal = normalMatrix * normal;
  vShade = clamp(0.35 + offset.y * 0.15 + offset.z * 0.2, 0.0, 1.0);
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
