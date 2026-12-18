// 空白のシルエットで先に見せる出現(HLSL / Shader Model 6.0)
// 人物形の穴(シルエットSDF)から光が漏れて輪郭を先に示し、1.2秒後に
// 実体が重なって現れる。off は穴なしで実体だけが現れる。
// On = 1 が技法側、0 が比較側(実体が直接現れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float LeadSec;  // 輪郭が先行する秒数 (既定 1.2)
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
  float2 p = float2((uv.x - 0.5) * 1.8, uv.y * 1.5 - 0.12);
  float tSec = ph * 4.0;
  float dHead = length(p - float2(0.0, 1.08)) - 0.17;
  float2 pa = p - float2(0.0, 0.88);
  float2 ba = float2(0.0, -0.78);
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float dBody = length(pa - ba * h) - 0.24;
  float dSil = min(dHead, dBody);
  float hole = (1.0 - smoothstep(-0.015, 0.015, dSil));
  float glow = exp(-max(dSil, 0.0) * 9.0);
  float holeOn = On > 0.5 ? smoothstep(0.0, 0.35, tSec) * (1.0 - smoothstep(2.6, 3.4, tSec)) : 0.0;
  float bodyOn = On > 0.5 ? smoothstep(LeadSec, LeadSec + 0.5, tSec) : smoothstep(0.3, 0.8, tSec);
  bodyOn *= 1.0 - smoothstep(3.5, 3.95, tSec);
  float3 col = lerp(float3(0.16, 0.15, 0.20), float3(0.30, 0.28, 0.36), uv.y);
  col += float3(1.0, 0.82, 0.50) * glow * holeOn * 0.75;
  col = lerp(col, float3(1.0, 0.90, 0.66), hole * holeOn * (1.0 - bodyOn));
  float3 figure = lerp(float3(0.18, 0.30, 0.52), float3(0.85, 0.45, 0.30), smoothstep(0.75, 0.95, p.y));
  col = lerp(col, figure, hole * bodyOn);
  float value = holeOn * (1.0 - bodyOn) + bodyOn * 0.5;
    return float4(col, 1.0);
}
