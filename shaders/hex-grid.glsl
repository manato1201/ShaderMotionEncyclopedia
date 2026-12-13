// 六角格子(六角座標への変換で、セルの中心との距離から縁を出す)
// 2 つのずれた四角格子のうち、中心に近い方を選ぶと六角セルへ写せる。
// 縁は中心からの距離の smoothstep。光の波が中心から広がり、時間で絵が変わる。
// 板(フルスクリーン quad)に貼る。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uPhase;   // 位相(0..2π でループ)
uniform float uCells;   // 横方向のセル数
uniform float uOn;      // 比較用: 0 = 四角の格子

varying vec2 vUv;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uCells, uCells * 0.625);
  vec3 col;
  if (uOn < 0.5) {
    // 四角の格子: 境目までの距離で線を出す
    vec2 g = abs(fract(p) - 0.5);
    float line = smoothstep(0.44, 0.5, max(g.x, g.y));
    col = mix(vec3(0.13, 0.16, 0.20), vec3(0.55, 0.62, 0.70), line);
  } else {
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;   // 近い方のセルの中心からのずれ
    vec2 id = p - gv;
    float d = max(abs(gv.x), abs(gv.x) * 0.5 + abs(gv.y) * 0.8660254);
    float edge = smoothstep(0.44, 0.5, d);
    float tint = hash21(id);
    vec3 cell = mix(vec3(0.10, 0.30, 0.34), vec3(0.16, 0.55, 0.52), tint);
    // 中心から広がる光の波(位相で進み、ループで戻る)
    float wave = 0.5 + 0.5 * sin(uPhase - length(vUv - 0.5) * 9.0);
    cell *= 0.75 + 0.45 * wave;
    col = mix(cell, vec3(0.92, 0.88, 0.78), edge);
  }
  gl_FragColor = vec4(col, 1.0);
}
