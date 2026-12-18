// スクリーンスペース反射(SSR)(HLSL / Shader Model 6.0)
// 反射方向へ画面内の深度を辿るSSRの最小実装。床の各点から反射レイを
// 画面空間で進め、当たった場所の色を映り込みにする。
// On = 1 が技法側、0 が比較側(乾いた床・映り込みなし)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Steps;  // 反射レイの段数 (既定 24)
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
  float3 col = lerp(float3(0.05, 0.06, 0.12), float3(0.12, 0.14, 0.26), uv.y);
  for (int k = 0; k < 4; k++) {
    float2 c = float2(0.16 + float(k) * 0.23, 0.72);
    float signMask = (abs(uv.x - c.x) < 0.075 && abs(uv.y - c.y) < 0.13) ? 1.0 : 0.0;
    float3 neon = k == 0 ? float3(1.0, 0.30, 0.55) : (k == 1 ? float3(0.25, 0.85, 1.0) : (k == 2 ? float3(1.0, 0.75, 0.25) : float3(0.45, 1.0, 0.55)));
    col = lerp(col, neon, signMask);
  }
  float value = 0.0;
  if (uv.y < 0.42) {
    float3 refl = float3(0.0, 0.0, 0.0);
    float hit = 0.0;
    if (On > 0.5) {
      float2 rayPos = uv;
      float rayDepth = 0.42 + (0.42 - uv.y) * 0.9;
      for (int stepI = 0; stepI < 24; stepI++) {
        rayPos += float2(0.0, 0.035);
        rayDepth -= 0.028;
        if (rayPos.y > 1.0) break;
        float ds = 1.0;
        float3 hitCol = lerp(float3(0.05, 0.06, 0.12), float3(0.12, 0.14, 0.26), rayPos.y);
        for (int k = 0; k < 4; k++) {
          float2 c = float2(0.16 + float(k) * 0.23, 0.72);
          if (abs(rayPos.x - c.x) < 0.075 && abs(rayPos.y - c.y) < 0.13) {
            ds = 0.55;
            hitCol = k == 0 ? float3(1.0, 0.30, 0.55) : (k == 1 ? float3(0.25, 0.85, 1.0) : (k == 2 ? float3(1.0, 0.75, 0.25) : float3(0.45, 1.0, 0.55)));
          }
        }
        if (rayDepth < ds) { refl = hitCol; hit = 1.0; break; }
      }
    }
    float ripple = 0.85 + 0.15 * sin(uv.x * 90.0 + ph * TAU);
    col = float3(0.08, 0.09, 0.14) + refl * hit * 0.75 * ripple;
    value = hit;
  }
    return float4(col, 1.0);
}
