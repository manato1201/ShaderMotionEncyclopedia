// 表面を伝う出現(測地距離ディゾルブ)(HLSL / Shader Model 6.0)
// 結び目曲線の最近傍点を探し、その弧パラメータを表面距離として
// 出現前線を進める。off は種点からの直線距離で広がる。
// On = 1 が技法側、0 が比較側(直線距離で別の輪へ飛び火する)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float FrontWidth;  // 前線の光る帯の幅 (既定 0.035)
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
  float2 p = float2((uv.x - 0.5) * 2.2, (uv.y - 0.5) * 1.45);
  float bestD = 10.0;
  float bestS = 0.0;
  for (int k = 0; k < 160; k++) {
    float ss = float(k) / 160.0;
    float ang = ss * TAU;
    float2 cp = float2(sin(ang) * 1.18 + sin(ang * 3.0) * 0.34, cos(ang) * 0.72 + cos(ang * 2.0) * 0.27);
    float d = length(p - cp);
    if (d < bestD) { bestD = d; bestS = ss; }
  }
  float2 seed = float2(sin(0.0) * 1.18 + sin(0.0) * 0.34, cos(0.0) * 0.72 + cos(0.0) * 0.27);
  float front = ph;
  float revealSurf = (1.0 - smoothstep(-0.012, 0.012, bestS - front));
  float revealEuclid = (1.0 - smoothstep(-0.03, 0.03, length(p - seed) - front * 2.3));
  float reveal = On > 0.5 ? revealSurf : revealEuclid;
  float tube = (1.0 - smoothstep(0.13, 0.17, bestD));
  float edgeSurf = 1.0 - smoothstep(0.0, FrontWidth, abs(bestS - front));
  float edgeEuclid = 1.0 - smoothstep(0.0, 0.09, abs(length(p - seed) - front * 2.3));
  float edge = On > 0.5 ? edgeSurf : edgeEuclid;
  float3 col = lerp(float3(0.07, 0.09, 0.14), float3(0.16, 0.20, 0.28), uv.y);
  col = lerp(col, float3(0.30, 0.34, 0.42), tube * 0.75);
  col = lerp(col, float3(0.98, 0.72, 0.25), tube * reveal);
  col += float3(1.0, 0.85, 0.45) * tube * edge * 0.9;
  float value = tube * reveal;
    return float4(col, 1.0);
}
