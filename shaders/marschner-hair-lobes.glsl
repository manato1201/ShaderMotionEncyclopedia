// 髪の二重ハイライト(マルシュナー)(GLSL)
// 芯の計算: 髪の表面反射(R)と内部透過(TT)の2つのローブを、角度のずれた帯として重ねる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「白い帯と色の付いた帯がずれて2本現れる」、on = 0 が「単一のハイライト帯だけになる」。
// 近似の明記: マルシュナーの散乱関数の積分ではなく、R/TT/TRT各ローブを角度位置のずれたガウス帯で表す最小形。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 白い帯と色の付いた帯がずれて2本現れる / 0 = 単一のハイライト帯だけになる
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float lightAng = mix(-0.7, 0.7, tri);
    float strand = 0.75 + 0.25 * sin(p.x * 90.0 + sin(p.y * 6.0) * 2.0);
    float curve = p.x + 0.18 * sin(p.y * 2.2);
    float rLobe = exp(-pow((curve - lightAng * 0.45) * 4.2, 2.0));
    float ttLobe = exp(-pow((curve - lightAng * 0.45 - 0.30) * 3.0, 2.0));
    float trtLobe = exp(-pow((curve - lightAng * 0.45 + 0.34) * 5.0, 2.0));
    vec3 hair = vec3(0.16, 0.09, 0.05) * strand;
    vec3 col = mix(vec3(0.08, 0.08, 0.11), vec3(0.16, 0.15, 0.19), uv.y);
    float mask = smoothstep(0.02, -0.02, abs(p.x) - 0.62);
    vec3 shaded = hair + vec3(1.0, 0.98, 0.94) * rLobe * 0.85;
    shaded += mix(vec3(0.0, 0.0, 0.0), vec3(0.85, 0.42, 0.16) * ttLobe * 0.95
                + vec3(0.55, 0.26, 0.10) * trtLobe * 0.45, on);
    col = mix(col, shaded * strand, mask);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
