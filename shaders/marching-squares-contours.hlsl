// 等高線の地形図(マーチングスクエア)(HLSL / Shader Model 6.0)
// 高さ場の等値線を、勾配で割った距離推定で線として描く。
// 主曲線は5本ごとに太く。off は濃淡だけ。
// On = 1 が技法側、0 が比較側(濃淡だけの地形)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Interval;  // 等高線の間隔(m) (既定 0.18)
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
  float hC = 0.0;
  float hX = 0.0;
  float hY = 0.0;
  for (int tap = 0; tap < 3; tap++) {
    float2 q = uv + float2(tap == 1 ? 0.004 : 0.0, tap == 2 ? 0.004 : 0.0);
    float hh = 0.85 * exp(-pow(length(float2((q.x - 0.32) * 1.5, q.y - 0.62)) * 2.6, 2.0))
             + 0.62 * exp(-pow(length(float2((q.x - 0.72) * 1.5, q.y - 0.38)) * 3.1, 2.0))
             + 0.18 * sin(q.x * 9.0 + ph * TAU) * sin(q.y * 7.0);
    if (tap == 0) hC = hh;
    if (tap == 1) hX = hh;
    if (tap == 2) hY = hh;
  }
  float2 grad = float2(hX - hC, hY - hC) / 0.004;
  float gradLen = max(length(grad), 0.15);
  float level = hC / Interval;
  float fracLevel = abs(frac(level) - 0.5);
  float distToLine = fracLevel * Interval / gradLen;
  float lineMask = (1.0 - smoothstep(0.0025, 0.006, distToLine));
  float majorLevel = hC / (Interval * 5.0);
  float distMajor = abs(frac(majorLevel) - 0.5) * Interval * 5.0 / gradLen;
  float major = (1.0 - smoothstep(0.005, 0.011, distMajor));
  float3 col = lerp(float3(0.35, 0.60, 0.38), float3(0.85, 0.78, 0.55), clamp(hC * 1.1, 0.0, 1.0));
  col = lerp(col, float3(0.96, 0.94, 0.90), smoothstep(0.78, 0.92, hC));
  if (On > 0.5) {
    col = lerp(col, float3(0.35, 0.24, 0.14), lineMask * 0.75);
    col = lerp(col, float3(0.25, 0.16, 0.08), major * 0.9);
  }
  float value = clamp(hC, 0.0, 1.0);
    return float4(col, 1.0);
}
