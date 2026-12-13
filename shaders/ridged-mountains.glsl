// 稜線の山脈(リジッドノイズ)
// 頂点シェーダーで板を押し上げる。1-|2n-1| の折り返しで尾根が尖る。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
uniform float uOn;        // 比較用: 0 = fBm のなめらかな丘 / 1 = 稜線
uniform float uHeight;    // 山の高さ
uniform float uScale;     // ノイズの細かさ
uniform float uTime;      // 秒。模様がゆっくり流れる
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
varying float vH;
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float heightAt(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  float norm = 0.0;
  for (int i = 0; i < 5; i++) {
    float n = vnoise2(p);
    float smoothH = n;
    float ridge = 1.0 - abs(2.0 * n - 1.0);   // 絶対値で折り返すと尾根が尖る
    ridge = ridge * ridge;
    v += a * mix(smoothH, ridge, uOn);
    norm += a;
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / norm;
}
void main() {
  vec2 flow = vec2(sin(uTime * 0.7854), cos(uTime * 0.7854)) * 0.12;  // 8 秒で 1 周
  vec2 p = position.xy * uScale + flow;
  float e = 0.035;
  float h = heightAt(p);
  float hx = heightAt(p + vec2(e, 0.0));
  float hy = heightAt(p + vec2(0.0, e));
  vec3 pos = position;
  pos.z += h * uHeight;
  float dhx = (hx - h) * uHeight / (e / uScale);
  float dhy = (hy - h) * uHeight / (e / uScale);
  vec3 nrm = normalize(vec3(-dhx, -dhy, 1.0));
  vH = h;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uLowColor;
uniform vec3 uMidColor;
uniform vec3 uHighColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

vec3 shade(vec3 base, vec3 N, vec3 posW, float depth, float specPow, float specAmt) {
  vec3 V = normalize(cameraPosition - posW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}
varying float vH;
void main() {
  vec3 base = mix(uLowColor, uMidColor, smoothstep(0.15, 0.55, vH));
  base = mix(base, uHighColor, smoothstep(0.62, 0.85, vH));
  vec3 N = normalize(vNormalW);
  vec3 col = shade(base, N, vPosW, vDepth, 18.0, 0.06);
  gl_FragColor = vec4(col, 1.0);
}
