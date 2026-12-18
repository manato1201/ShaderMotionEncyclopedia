// 迷路生成(ウィルソン法)(HLSL / Shader Model 6.0)
// ウィルソン法そのもの:ランダムウォークの次方向を上書き記録し
// (ループ消去)、訪問済み木へつないで一様な全域木を作る。
// On = 1 が技法側、0 が比較側(壁だけの格子)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Seed;  // 乱数の種 (既定 7)
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float ph = frac(Time / Loop);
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
  float rngState = Seed * 12345.0 + 6789.0;
  for (int cellI = 0; cellI < 176; cellI++) {
    if (visited[cellI] > 0.5) continue;
    int cur = cellI;
    for (int stepI = 0; stepI < 400; stepI++) {
      if (visited[cur] > 0.5) break;
      rngState = frac(rngState * 0.1031 + 0.12345) * 9973.0;
      float r = frac(rngState * 0.0713);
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
    for (int stepILp = 0; stepILp < 400; stepILp++) {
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
  float2 cellF = floor(uv * float2(W, H));
  int myCell = int(cellF.y) * 16 + int(cellF.x);
  float front = ph * 176.0;
  float grown = On > 0.5 ? (order[myCell] < front ? 1.0 : 0.0) : 0.0;
  float2 local = frac(uv * float2(W, H));
  float wall = (1.0 - smoothstep(0.02, 0.06, min(min(local.x, 1.0 - local.x), min(local.y, 1.0 - local.y))));
  float3 col = float3(0.10, 0.11, 0.16);
  float3 pathCol = lerp(float3(0.25, 0.55, 0.85), float3(0.95, 0.70, 0.30), order[myCell] / 176.0);
  col = lerp(col, pathCol, grown * 0.9);
  col = lerp(col, float3(0.55, 0.50, 0.44), wall * 0.85);
  float value = grown;
    return float4(col, 1.0);
}
