// 平面投影の影（影地図なしの鋭い影）(GLSL)
// 芯の計算: 平面への投影行列で影を直接描く: 光方向に沿って地面 y=0 まで伸ばした点が影になる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「影地図なしで輪郭の鋭い影が地面に落ちる」、on = 0 が「足元の丸いブロブ影だけになる」。
// 近似の明記: 3Dの投影行列ではなく、断面で影の投影点 = p - L×(p.y-地面)/L.y を計算する最小形。原理は平面投影と同じ。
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
uniform float uOn;           // 1 = 影地図なしで輪郭の鋭い影が地面に落ちる / 0 = 足元の丸いブロブ影だけになる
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
vec2 projectToGround(vec2 q, vec2 lightDir, float groundY) {
  float t = (groundY - q.y) / lightDir.y;
  return q + lightDir * t;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec2 lightDir = normalize(vec2(0.55, -1.0));
    float jump = tri;
    vec2 hip = vec2(-0.15, 0.02 + jump * 0.34);
    vec2 head = hip + vec2(0.03, 0.34);
    vec2 footL = hip + vec2(-0.16, -0.34 + jump * 0.10);
    vec2 footR = hip + vec2(0.18, -0.30 + jump * 0.16);
    float groundY = -0.36;
    vec2 sHip = projectToGround(hip, lightDir, groundY);
    vec2 sHead = projectToGround(head, lightDir, groundY);
    vec2 sFootL = projectToGround(footL, lightDir, groundY);
    vec2 sFootR = projectToGround(footR, lightDir, groundY);
    float shadowD = min(segd(p, sHip, sHead), min(segd(p, sHip, sFootL), segd(p, sHip, sFootR)));
    float planarShadow = smoothstep(0.075, 0.068, shadowD) * step(abs(p.y - groundY), 0.30);
    float blob = smoothstep(0.30, 0.10, length((p - vec2(-0.12, groundY)) * vec2(1.0, 3.2)));
    vec3 col = mix(vec3(0.58, 0.72, 0.88), vec3(0.86, 0.91, 0.96), uv.y);
    col = mix(col, vec3(0.62, 0.60, 0.54), step(p.y, groundY + 0.02));
    col *= 1.0 - mix(blob, planarShadow, on) * 0.55;
    col = mix(col, vec3(0.24, 0.36, 0.62), smoothstep(0.075, 0.067, segd(p, hip, head)));
    col = mix(col, vec3(0.20, 0.22, 0.30), smoothstep(0.052, 0.045, segd(p, hip, footL)));
    col = mix(col, vec3(0.20, 0.22, 0.30), smoothstep(0.052, 0.045, segd(p, hip, footR)));
    col = mix(col, vec3(0.96, 0.80, 0.66), smoothstep(0.100, 0.092, length(p - (head + vec2(0.01, 0.13)))));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
