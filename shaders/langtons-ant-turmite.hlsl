// ラングトンの蟻(HLSL / Shader Model 6.0)
// ラングトンの蟻そのもの:白で右・黒で左へ曲がり色を反転して進む。
// 軌跡の点を順に置く。off は初期配置のまま。
// On = 1 が技法側、0 が比較側(白いタイルの面)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Steps;  // シミュレーション歩数 (既定 900)
    float Count;  // 既定 512
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float gridState[864];
  for (int k = 0; k < 864; k++) gridState[k] = 0.0;
  int antX = 18;
  int antY = 12;
  int antDir = 0;
  float myStep = u * Steps;
  float maxStep = On > 0.5 ? ph * Steps : 0.0;
  float3 center = float3(0.0, 1.1, 0.0);
  float found = 0.0;
  for (int stepI = 0; stepI < 900; stepI++) {
    if (float(stepI) >= myStep && found < 0.5) {
      center = float3((float(antX) / 35.0 - 0.5) * 4.2, 0.25 + float(antY) / 23.0 * 1.9, 0.0);
      found = 1.0;
    }
    int cellI = antY * 36 + antX;
    float state = gridState[cellI];
    if (state < 0.5) {
      antDir = antDir + 1;
      if (antDir > 3) antDir = 0;
      gridState[cellI] = 1.0;
    } else {
      antDir = antDir - 1;
      if (antDir < 0) antDir = 3;
      gridState[cellI] = 0.0;
    }
    if (antDir == 0) antY += 1;
    if (antDir == 1) antX += 1;
    if (antDir == 2) antY -= 1;
    if (antDir == 3) antX -= 1;
    if (antX < 0) antX += 36;
    if (antX > 35) antX -= 36;
    if (antY < 0) antY += 24;
    if (antY > 23) antY -= 24;
  }
  float visible = myStep <= maxStep ? 1.0 : 0.0;
  float shade = u;
  float pscale = visible > 0.5 ? 0.85 : 0.001;
  float3 col = lerp(float3(0.25, 0.55, 0.90), float3(0.95, 0.55, 0.25), u);
  if (u < 0.02) {
    center = float3((u / 0.02 - 0.5) * 4.2, 0.18, 0.0);
    pscale = 0.7;
    col = float3(0.45, 0.48, 0.55);
  }
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
