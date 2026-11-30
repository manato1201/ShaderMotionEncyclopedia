// マットキャップ(視線から見た法線で 1 枚の球の絵を引く)
// 「光と映り込みを焼き込んだ球の絵」を 1 枚用意し、視点空間の法線の xy をその絵の座標にして色を取る。
// 光の計算をしないので軽く、どんな形にも同じ質感が乗る。代わりに、光と映り込みはいつもカメラに付いてくる。
// 視線補正(uViewFix): 画面の端では視線が斜めになるので、法線を「視線に垂直な 2 軸」で測り直すと球の絵がゆがまない。
// Three.js の ShaderMaterial 用。position・normal・normalMatrix・modelViewMatrix・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec3 vViewN;   // 視点空間の法線
varying vec3 vViewPos; // 視点空間の位置
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vViewN = normalize(normalMatrix * normal);
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vViewPos = view.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform sampler2D uMatcap;   // 球の絵(光と映り込みを焼き込んだもの)
uniform float uMix;          // 拡散とマットキャップを混ぜる割合
uniform float uGain;         // マットキャップの明るさ
uniform float uViewFix;      // 0 = 法線の xy をそのまま / 1 = 視線に垂直な 2 軸で測り直す
uniform float uMatcapOn;     // 比較用: 0 = 拡散だけ
uniform vec3 uBaseColor;     // 拡散だけのときの色
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vViewN;
varying vec3 vViewPos;
varying vec3 vNormalW;
varying float vDepth;

vec2 matcapUv(vec3 n, vec3 viewPos, float fix) {
  vec2 plain = n.xy;
  vec3 v = normalize(-viewPos);                   // 面からカメラへの向き(視点空間)
  vec3 x = normalize(vec3(v.z, 0.0, -v.x));       // 視線に垂直な横の軸
  vec3 y = cross(v, x);                           // 視線に垂直な縦の軸
  vec2 fixed2 = vec2(dot(x, n), dot(y, n));
  return mix(plain, fixed2, fix) * 0.495 + 0.5;   // 0.495: 絵の縁ぎりぎりを引かない
}

void main() {
  vec3 n = normalize(vViewN);
  vec3 cap = texture2D(uMatcap, matcapUv(n, vViewPos, uViewFix)).rgb * uGain;

  // 比較用のふつうの拡散(舞台の光で照らす)
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 diffuse = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265;

  vec3 col = mix(diffuse, cap, clamp(uMix, 0.0, 1.0) * uMatcapOn);
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
