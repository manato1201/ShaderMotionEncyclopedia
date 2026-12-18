// 色ガラスの色付き影(ステンドグラス)(HLSL / Shader Model 6.0)
// 色ガラスの透過色を光の方向へ床へ投影する。影の色はガラスの色×
// 透過率で決まる。off は透過を考えない黒い影。
// On = 1 が技法側、0 が比較側(黒い影だけ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Transmittance;  // ガラスの透過率 (既定 0.82)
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
  float2 p = uv;
  float sunShift = 0.16 + 0.10 * sin(ph * TAU);
  float3 col = lerp(float3(0.62, 0.58, 0.52), float3(0.78, 0.74, 0.68), uv.y);
  float tile = smoothstep(0.48, 0.50, max(abs(frac(p.x * 6.0) - 0.5), abs(frac(p.y * 4.0) - 0.5)));
  col *= 1.0 - tile * 0.18;
  float3 paneCols[6];
  paneCols[0] = float3(0.85, 0.20, 0.25);
  paneCols[1] = float3(0.95, 0.60, 0.15);
  paneCols[2] = float3(0.95, 0.85, 0.25);
  paneCols[3] = float3(0.25, 0.75, 0.40);
  paneCols[4] = float3(0.20, 0.45, 0.90);
  paneCols[5] = float3(0.55, 0.30, 0.80);
  float value = 0.0;
  for (int k = 0; k < 6; k++) {
    float2 paneC = float2(0.14 + float(k) * 0.145, 0.78);
    float2 shadowC = paneC + float2(sunShift, -0.42);
    float dPane = length(float2((p.x - paneC.x) * 1.5, p.y - paneC.y)) - 0.085;
    float dShadow = length(float2((p.x - shadowC.x) * 1.5, (p.y - shadowC.y) * 0.72)) - 0.10;
    float shadowMask = (1.0 - smoothstep(-0.02, 0.035, dShadow));
    float3 shadowCol = On > 0.5 ? paneCols[k] * Transmittance + float3(0.10, 0.10, 0.10) : float3(0.16, 0.16, 0.18);
    col = lerp(col, shadowCol, shadowMask * 0.88);
    float paneMask = (1.0 - smoothstep(-0.012, 0.012, dPane));
    col = lerp(col, paneCols[k] * 1.05, paneMask);
    value = max(value, shadowMask);
  }
  float frame = (1.0 - smoothstep(0.004, 0.012, abs(p.y - 0.78) - 0.13)) * (1.0 - smoothstep(0.48, 0.50, abs(p.x - 0.50)));
  col = lerp(col, float3(0.18, 0.16, 0.14), frame * 0.7);
    return float4(col, 1.0);
}
