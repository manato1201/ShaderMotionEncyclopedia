// ピント送りのボケの大きさを計算する(GLSL)
// 本当のボケは「絵を描いてから、深度で決まる半径でぼかす」ポスト処理(three.ts の板・HLSL の PSGather)。
// ここではその芯の計算 ―― 焦点の距離 zf を時間で送り、各点の錯乱円の半径 c = blur · |1/zf − 1/z| を求める ―― を、
// 物を描くシェーダーの中で色のにじみ(灰色へ寄せて沈める)として近似して見せる。ピントの面の近くだけ元の色が残る。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec4 viewPos = viewMatrix * modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vDepth = -viewPos.z;                                   // カメラからの奥行き
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
uniform float uTime;          // 秒
uniform float uFocusNear;     // @default 6
uniform float uFocusFar;      // @default 16
uniform float uBlur;          // @default 32
uniform float uMaxR;          // @default 12

varying vec3 vNormalW;
varying float vDepth;

// 8 秒のループ: 1.5s 待つ → 1.5s で奥へ → 2.5s 待つ → 1.5s で手前へ → 1s 待つ
float focusProgress(float t) {
  float x = mod(t, 8.0);
  return x < 4.0 ? smoothstep(1.5, 3.0, x) : 1.0 - smoothstep(5.5, 7.0, x);
}

void main() {
  float zf = mix(uFocusNear, uFocusFar, focusProgress(uTime));
  float coc = min(uBlur * abs(1.0 / zf - 1.0 / vDepth), uMaxR);   // 画素(画面の高さ 800px のとき)
  float blur = coc / uMaxR;                                       // 0 = ピントが合う、1 = いちばんぼける

  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
  // にじみの近似: 陰影の差が平らになり(周りと混ざる)、少し暗く沈む
  vec3 soft = vec3(0.89, 0.87, 0.84) * 0.42;
  col = mix(col, soft, blur * 0.85);
  gl_FragColor = vec4(col, 1.0);
}
