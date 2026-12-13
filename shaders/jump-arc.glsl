// ジャンプの放物線を頂点シェーダーで再現する(GLSL)
// uTime から滞空の進み具合 u(0..1)を求め、頂点を h = H·4u(1-u) だけ持ち上げる。
// 縦速度は頂点(u=0.5)で 0、跳び上がりと着地で最大になる。休止の区間は高さ 0。
// Three.js の ShaderMaterial 用。position・normal と行列は Three.js が渡す。
// 高さの既定値 0.9 は検証ハーネスの箱の列に収めるための値で、デモでは 1.8 を使う(式は同じ)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;     // 秒
uniform float uLoop;     // @default 4
uniform float uAirStart; // @default 0.8
uniform float uAirTime;  // @default 2
uniform float uHeight;   // @default 0.9

varying vec3 vNormal;
varying float vHeight01; // 高さ / uHeight(0..1)。色の変化に使う

void main() {
  float x = mod(uTime, uLoop);
  float u = clamp((x - uAirStart) / uAirTime, 0.0, 1.0);
  float airborne = step(uAirStart, x) * step(x, uAirStart + uAirTime);
  float h = uHeight * 4.0 * u * (1.0 - u) * airborne;

  vec3 pos = position;
  pos.y += h;
  vNormal = normalMatrix * normal;
  vHeight01 = uHeight > 0.0 ? h / uHeight : 0.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vHeight01;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.85, 0.82, 0.78), vec3(1.0, 0.69, 0.34), vHeight01);
  vec3 col = base * (0.2 + 0.8 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
