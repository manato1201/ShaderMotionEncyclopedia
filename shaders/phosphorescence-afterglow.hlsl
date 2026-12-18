// 蓄光(消灯後の残光)(HLSL / Shader Model 6.0)
// 充電中は明るく、消灯後は exp(-t/τ) で指数減衰する残光。
// 星・月・石の形はSDFで切り抜く。
// On = 1 が技法側、0 が比較側(消灯で即座に暗い)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Tau;  // 残光の時定数(秒) (既定 1.05)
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
  float2 p = float2((uv.x - 0.5) * 1.8, uv.y * 1.4 - 0.1);
  float tSec = ph * 4.0;
  float lightsOn = tSec < 1.25 ? 1.0 : 0.0;
  float after = max(tSec - 1.25, 0.0);
  float glow = On > 0.5 ? exp(-after / Tau) : 0.0;
  float star = 10.0;
  for (int k = 0; k < 6; k++) {
    float2 sc = float2(-0.72 + float(k) * 0.29, 0.92 + 0.16 * sin(float(k) * 2.4));
    float2 sp = p - sc;
    float ang = atan2(sp.y, sp.x);
    float rr = length(sp);
    float starR = 0.085 * (0.62 + 0.38 * cos(ang * 5.0));
    star = min(star, rr - starR);
  }
  float moon = max(length(p - float2(0.55, 0.55)) - 0.20, -(length(p - float2(0.66, 0.62)) - 0.17));
  float stones = 10.0;
  for (int kLp = 0; kLp < 8; kLp++) {
    float2 sc = float2(-0.78 + float(kLp) * 0.22, 0.10 + 0.03 * sin(float(kLp) * 3.1));
    stones = min(stones, length(float2((p.x - sc.x) * 1.4, p.y - sc.y)) - 0.075);
  }
  float shape = min(min(star, moon), stones);
  float mask = (1.0 - smoothstep(-0.012, 0.012, shape));
  float3 room = lerp(float3(0.55, 0.58, 0.66), float3(0.78, 0.80, 0.86), uv.y);
  float3 dark = float3(0.03, 0.04, 0.08);
  float3 col = lerp(dark, room, lightsOn);
  float3 phosphor = float3(0.45, 0.95, 0.55);
  col = lerp(col, phosphor * (0.25 + 0.75 * lightsOn), mask * max(lightsOn, glow));
  col += phosphor * exp(-max(shape, 0.0) * 7.0) * glow * (1.0 - lightsOn) * 0.55;
  float value = mask * glow;
    return float4(col, 1.0);
}
