// アスキーアート(画面効果)
// 絵を等幅文字のセルに割り、セルの明るさで文字の濃さを選ぶ。文字の形はフォント画像を
// 使わず、線分までの距離で描く(点・縦線・十字・井桁・丸囲み・塗り)。色はセルの元の色。
// 絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uCells;   // 横のセル数
varying vec2 vUv;

float glyph(float level, vec2 q) {
  // q はセル内 -0.5..0.5。level 0=空白 1=点 2=縦線 3=十字 4=井桁 5=丸囲み
  float w = 0.11;
  if (level < 0.5) return 0.0;
  if (level < 1.5) return 1.0 - smoothstep(0.07, 0.11, length(q));
  if (level < 2.5) return 1.0 - smoothstep(w, w + 0.04, segDist(q, vec2(0.0, -0.34), vec2(0.0, 0.34)));
  if (level < 3.5) {
    float d = min(segDist(q, vec2(0.0, -0.36), vec2(0.0, 0.36)),
                  segDist(q, vec2(-0.32, 0.0), vec2(0.32, 0.0)));
    return 1.0 - smoothstep(w, w + 0.04, d);
  }
  if (level < 4.5) {
    float d = min(min(segDist(q, vec2(-0.16, -0.38), vec2(-0.16, 0.38)),
                      segDist(q, vec2(0.16, -0.38), vec2(0.16, 0.38))),
                  min(segDist(q, vec2(-0.36, -0.15), vec2(0.36, -0.15)),
                      segDist(q, vec2(-0.36, 0.15), vec2(0.36, 0.15))));
    return 1.0 - smoothstep(w * 0.85, w * 0.85 + 0.04, d);
  }
  float ring = abs(length(q * vec2(1.0, 1.15)) - 0.30);
  float core = length(q) - 0.10;
  return 1.0 - smoothstep(w, w + 0.04, min(ring, core));
}

void main() {
  vec3 col = texture2D(uMap, vUv).rgb;
  if (uOn > 0.5) {
    vec2 grid = vec2(uCells, uCells / 1.6);
    vec2 cell = floor(vUv * grid);
    vec2 center = (cell + 0.5) / grid;
    vec3 cellCol = texture2D(uMap, center, 2.0).rgb;
    float lum = dot(cellCol, vec3(0.2126, 0.7152, 0.0722));
    // 暗部を持ち上げて段階に割り当てる。走査の帯がゆっくり横切り、明るさが少し上がる
    float scan = exp(-pow((vUv.x - fract(uTime / 8.0) * 1.3 + 0.15) / 0.09, 2.0)) * 0.18;
    float level = floor(clamp(pow(lum, 0.62) + scan, 0.0, 0.999) * 6.0);
    vec2 q = fract(vUv * grid) - 0.5;
    float ink = glyph(level, q);
    vec3 paper = vec3(0.035, 0.045, 0.06);
    vec3 inkCol = clamp(cellCol * 1.15 + 0.04, 0.0, 1.0);
    col = mix(paper, inkCol, ink * clamp(uAmount, 0.0, 1.0));
    col += inkCol * scan * ink * 0.6;
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
