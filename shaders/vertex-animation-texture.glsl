// 頂点アニメーション(VAT: Vertex Animation Texture)
// 旗の波打ちを焼き込んだテクスチャ(横=頂点 375、縦=フレーム 32)を頂点シェーダーで読む。
// uv から頂点番号、時刻からフレーム番号を求め、2 フレーム分を補間して位置を決める。
// テクスチャの RGB=変位、A=陰影の明るさ。uOn = 0 では焼き込みを使わず平らな旗。
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // @default 4
uniform float uOn;           // @default 1
uniform sampler2D uVat;      // 焼き込みテクスチャ(375 × 32)
uniform vec2 uVatSize;       // (頂点数, フレーム数)
varying vec2 vUv;
varying float vShade;
varying float vDepth;

vec4 fetchVat(float vertexId, float frame) {
  vec2 tc = vec2((vertexId + 0.5) / uVatSize.x, (frame + 0.5) / uVatSize.y);
  return textureLod(uVat, tc, 0.0);
}

void main() {
  vUv = uv;
  // uv から頂点番号(25 列 × 15 行の格子)
  float col = floor(uv.x * 24.0 + 0.5);
  float row = floor(uv.y * 14.0 + 0.5);
  float vertexId = row * 25.0 + col;
  // 時刻からフレーム番号(32 フレームで 1 ループ)。端数は補間に使う
  float frameF = fract(uTime / uLoop) * uVatSize.y;
  float frame0 = floor(frameF);
  float frame1 = mod(frame0 + 1.0, uVatSize.y);
  vec4 a = fetchVat(vertexId, frame0);
  vec4 b = fetchVat(vertexId, frame1);
  vec4 vat = mix(a, b, fract(frameF));
  vec3 pos = position + vat.xyz * uOn;
  vShade = mix(1.0, vat.a, uOn);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vShade;
varying float vDepth;

void main() {
  // 旗の絵柄: 横縞と円の紋章
  vec3 col = vec3(0.92, 0.90, 0.86);
  float stripe = step(0.5, fract(vUv.y * 3.0));
  col = mix(col, vec3(0.10, 0.35, 0.55), stripe * 0.85);
  float emblem = 1.0 - smoothstep(0.16, 0.17, length((vUv - vec2(0.32, 0.5)) * vec2(1.71, 1.0)));
  col = mix(col, vec3(0.85, 0.25, 0.18), emblem);
  // 陰影は焼き込みの明るさ(vShade)で付ける
  col *= 0.45 + 0.75 * vShade;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
