// 迷路生成(ウィルソン法)(GLSL)
// ウィルソン法そのもの:ランダムウォークの次方向を上書き記録し
// (ループ消去)、訪問済み木へつないで一様な全域木を作る。
// uOn = 1 が技法側、0 が比較側(壁だけの格子)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uSeed; // @default 7  乱数の種
varying vec2 vUv;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  vec2 uv = vUv;
  float ph = fract(uTime / uLoop);
  float W = 16.0;
  float H = 11.0;
  float visited[176];
  float nextDir[176];
  float order[176];
  for (int k = 0; k < 176; k++) { visited[k] = 0.0; nextDir[k] = -1.0; order[k] = 999.0; }
  int startCell = 5 * 16 + 8;
  visited[startCell] = 1.0;
  order[startCell] = 0.0;
  float orderCount = 1.0;
  float rngState = uSeed * 12345.0 + 6789.0;
  for (int cellI = 0; cellI < 176; cellI++) {
    if (visited[cellI] > 0.5) continue;
    int cur = cellI;
    for (int stepI = 0; stepI < 400; stepI++) {
      if (visited[cur] > 0.5) break;
      rngState = fract(rngState * 0.1031 + 0.12345) * 9973.0;
      float r = fract(rngState * 0.0713);
      int dir = int(r * 4.0);
      int cx = cur - (cur / 16) * 16;
      int cy = cur / 16;
      int nx = cx;
      int ny = cy;
      if (dir == 0) nx = cx + 1;
      if (dir == 1) nx = cx - 1;
      if (dir == 2) ny = cy + 1;
      if (dir == 3) ny = cy - 1;
      if (nx < 0 || nx > 15 || ny < 0 || ny > 10) continue;
      nextDir[cur] = float(dir);
      cur = ny * 16 + nx;
    }
    cur = cellI;
    for (int stepI = 0; stepI < 400; stepI++) {
      if (visited[cur] > 0.5) break;
      visited[cur] = 1.0;
      order[cur] = orderCount;
      orderCount += 1.0;
      int dir = int(nextDir[cur]);
      int cx = cur - (cur / 16) * 16;
      int cy = cur / 16;
      if (dir == 0) cx += 1;
      if (dir == 1) cx -= 1;
      if (dir == 2) cy += 1;
      if (dir == 3) cy -= 1;
      cur = cy * 16 + cx;
    }
  }
  vec2 cellF = floor(uv * vec2(W, H));
  int myCell = int(cellF.y) * 16 + int(cellF.x);
  float front = ph * 176.0;
  float grown = uOn > 0.5 ? (order[myCell] < front ? 1.0 : 0.0) : 0.0;
  vec2 local = fract(uv * vec2(W, H));
  float wall = (1.0 - smoothstep(0.02, 0.06, min(min(local.x, 1.0 - local.x), min(local.y, 1.0 - local.y))));
  vec3 col = vec3(0.10, 0.11, 0.16);
  vec3 pathCol = mix(vec3(0.25, 0.55, 0.85), vec3(0.95, 0.70, 0.30), order[myCell] / 176.0);
  col = mix(col, pathCol, grown * 0.9);
  col = mix(col, vec3(0.55, 0.50, 0.44), wall * 0.85);
  float value = grown;
  gl_FragColor = vec4(col, 1.0);
}
