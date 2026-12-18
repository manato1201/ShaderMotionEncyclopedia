// GPUインスタンシング
// 同じ木を 400 本、1 回の描画で森にする。配置・大きさ・風の揺れは gl_InstanceID の
// ハッシュと時間だけで頂点シェーダーが決める(CPU は行列を 1 つも送らない)。
// uMode 0 = 幹、1 = 樹冠。uOn = 0 では配置が消え、全て原点に重なって 1 本に見える(比較用)。
// 揺れは 2 周期/ループで、ループの頭と尻が一致する。
// Three.js の ShaderMaterial 用(InstancedMesh に当てる)。position・normal と行列は Three.js が渡す。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uMode;     // 0 = 幹 / 1 = 樹冠
uniform float uWind;     // 風の揺れの強さ
varying vec3 vNormalW;
varying float vSeed;
varying float vDepth;
const float TAU = 6.28318530718;
float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  float phase = uTime / uLoop * TAU;
  float i = float(gl_InstanceID);
  float s1 = hash11(i * 1.71);
  float s2 = hash11(i * 3.13 + 7.0);
  float s3 = hash11(i * 5.37 + 19.0);
  vSeed = s3;
  // 20 × 20 の格子+ハッシュのずれで森の配置を作る
  float gx = mod(i, 20.0);
  float gz = floor(i / 20.0);
  vec2 place = vec2(-5.7 + gx * 0.6 + (s1 - 0.5) * 0.42,
                    -4.6 + gz * 0.48 + (s2 - 0.5) * 0.34);
  float scale = 0.72 + s3 * 0.65;
  vec3 pos = position * scale;
  // 風の揺れ: 高い所ほど大きく、木ごとに位相がずれる
  float sway = sin(phase * 2.0 + s1 * TAU + place.x * 0.6) * uWind;
  pos.x += sway * pow(max(position.y, 0.0), 2.0) * 0.10;
  pos += vec3(place.x, 0.0, place.y) * uOn;
  vNormalW = normal;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uMode;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying float vSeed;
varying float vDepth;
void main() {
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uLightDir);
  float ndl = max(dot(N, L), 0.0);
  vec3 base = uMode < 0.5
    ? mix(vec3(0.16, 0.10, 0.06), vec3(0.24, 0.16, 0.10), vSeed)
    : mix(vec3(0.03, 0.16, 0.07), vec3(0.10, 0.34, 0.14), vSeed);
  vec3 col = base * (0.30 + 0.85 * ndl) + uSkyColor * 0.10;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
