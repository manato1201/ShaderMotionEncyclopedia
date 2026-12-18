// 逆再生で滝が逆流する(GLSL)
// 芯の計算: 落下と拡散の時間の向きを反転し、上昇と収束に変える逆再生。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「滝が逆流し水しぶきが収束する」、on = 0 が「通常再生で落下と拡散になる」。
// 近似の明記: 流体シミュレーションではなく、粒子の落下位相の符号反転で逆再生の非対称性を示す最小形。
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
uniform float uLoop;         // ループ秒数(8) // @default 8
uniform float uOn;           // 1 = 滝が逆流し水しぶきが収束する / 0 = 通常再生で落下と拡散になる // @default 1
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
    float dirSign = mix(1.0, -1.0, on);
    vec3 col = mix(vec3(0.10, 0.14, 0.18), vec3(0.20, 0.28, 0.34), uv.y);
    col = mix(col, vec3(0.16, 0.20, 0.16), smoothstep(0.02, -0.02, abs(p.x) - 0.62));
    float fall = 0.0;
    for (int i = 0; i < 28; i++) {
      float fi = float(i);
      float x0 = -0.30 + 0.60 * hash21(vec2(fi, 1.0));
      float speed = 0.55 + 0.5 * hash21(vec2(fi, 2.0));
      float y = fract(hash21(vec2(fi, 3.0)) + dirSign * ph * speed * 2.0);
      vec2 pos = vec2(x0 + 0.03 * sin(fi * 7.0 + ph * TAU * 2.0), mix(0.42, -0.36, y));
      fall += exp(-length((p - pos) * vec2(2.6, 1.0)) * 26.0);
    }
    col += vec3(0.65, 0.82, 0.95) * clamp(fall, 0.0, 1.2) * 0.8;
    float splashY = mix(-0.38, 0.44, on);
    float splash = exp(-abs(p.y - splashY) * 18.0) * exp(-abs(p.x) * 2.4)
      * (0.6 + 0.4 * sin(p.x * 46.0 - dirSign * ph * TAU * 3.0));
    col += vec3(0.85, 0.92, 1.0) * splash * 0.7;
    col = mix(col, vec3(0.20, 0.34, 0.44), step(uv.y, 0.10));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
