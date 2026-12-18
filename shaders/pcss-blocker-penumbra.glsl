// 柔らかい影（接地は硬く、離れるほどぼける）(GLSL)
// 芯の計算: 遮蔽物までの距離から半影の幅を求め、接地部は硬く離れるほどぼける影にする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「接地は硬く、ボールが離れるほど影の縁がぼける」、on = 0 が「距離によらず同じぼけ幅の影になる」。
// 近似の明記: 影地図の遮蔽物探索ではなく、半影幅 = 光源の大きさ × 遮蔽物から受光面までの距離 / 光源から遮蔽物までの距離、の式だけを取り出す最小形。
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
uniform float uLoop;         // ループ秒数(5)
uniform float uOn;           // 1 = 接地は硬く、ボールが離れるほど影の縁がぼける / 0 = 距離によらず同じぼけ幅の影になる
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
    float height = mix(0.55, 1.9, tri);
    float lightSize = 0.35;
    float penumbra = lightSize * height / max(2.2 - height, 0.35);
    float blur = mix(0.05, clamp(penumbra, 0.02, 0.30), on);
    vec2 shadowC = vec2(0.10 + height * 0.10, -0.34);
    float shadowR = 0.20 + height * 0.05;
    vec2 sp = (p - shadowC) * vec2(1.0, 2.6);
    float shadow = smoothstep(shadowR + blur, shadowR - blur, length(sp));
    vec3 col = mix(vec3(0.62, 0.60, 0.56), vec3(0.82, 0.84, 0.88), uv.y);
    col *= 1.0 - shadow * mix(0.55, 0.72, 1.0 - clamp(height / 1.9, 0.0, 1.0));
    vec2 ballC = vec2(-0.05, -0.34 + height * 0.34);
    float ball = smoothstep(0.20, 0.19, length(p - ballC));
    float shade = clamp(0.45 + (p.x - ballC.x) * -1.6 + (p.y - ballC.y) * 1.8, 0.1, 1.1);
    col = mix(col, vec3(0.78, 0.34, 0.26) * shade, ball);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
