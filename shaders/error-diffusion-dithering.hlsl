// 誤差拡散ディザ(HLSL / Shader Model 6.0)
// Floyd-Steinberg法そのもの:走査順に二値化し、切り捨て誤差を
// 7/16・3/16・5/16・1/16で未処理の隣へ配る。off はしきい値だけ。
// On = 1 が技法側、0 が比較側(単純な二値化で階調が潰れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Threshold;  // 二値化のしきい値 (既定 0.5)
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
  float2 grid = float2(24.0, 18.0);
  float2 cell = floor(uv * grid);
  float eCur[26];
  float eNext[26];
  for (int k = 0; k < 26; k++) { eCur[k] = 0.0; eNext[k] = 0.0; }
  float result = 0.0;
  float sceneCell = 0.0;
  for (int row = 0; row < 18; row++) {
    float carry = 0.0;
    for (int colI = 0; colI < 24; colI++) {
      float2 q = float2((float(colI) + 0.5) / 24.0, (float(row) + 0.5) / 18.0);
      float ridge = 0.42 + 0.16 * sin(q.x * 9.0 + 1.7) + 0.08 * sin(q.x * 23.0);
      float scene = 0.88 - 0.45 * q.y;
      if (q.y < ridge) scene = 0.18 + 0.35 * q.y;
      float sunD = length(q - float2(0.72 + 0.08 * sin(ph * TAU), 0.78));
      if (sunD < 0.13) scene = 0.97;
      float val = scene + eCur[colI + 1] + carry;
      float outV = val > Threshold ? 1.0 : 0.0;
      float err = val - outV;
      carry = err * 7.0 / 16.0;
      eNext[colI] += err * 3.0 / 16.0;
      eNext[colI + 1] += err * 5.0 / 16.0;
      eNext[colI + 2] += err * 1.0 / 16.0;
      if (float(colI) == cell.x && float(row) == cell.y) { result = outV; sceneCell = scene; }
    }
    for (int k = 0; k < 26; k++) { eCur[k] = eNext[k]; eNext[k] = 0.0; }
  }
  float bw = On > 0.5 ? result : (sceneCell > Threshold ? 1.0 : 0.0);
  float3 col = lerp(float3(0.08, 0.09, 0.14), float3(0.96, 0.94, 0.88), bw);
  float value = bw;
    return float4(col, 1.0);
}
