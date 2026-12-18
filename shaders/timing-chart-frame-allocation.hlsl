// タイミング配分(詰まりと開き)(HLSL / Shader Model 6.0)
// 同じ姿勢列でもコマ配分で速度感が変わる。頂点で詰め落下で開く配分を
// 残像の間隔で示す。off は等間隔配分。
// On = 1 が技法側、0 が比較側(等速の上下(配分なし))。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Bounces;  // 1ループの跳ね回数 (既定 2)
    float Count;  // 既定 45
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float ghost = floor(u * 9.0);
  float along = frac(u * 9.0);
  float bt = ph - ghost * 0.018;
  float cyc = frac(bt * Bounces);
  float yAlloc = 0.35 + 1.45 * (1.0 - pow(abs(cyc * 2.0 - 1.0), 2.2));
  float yLinear = 0.35 + 1.45 * (1.0 - abs(cyc * 2.0 - 1.0));
  float y = On > 0.5 ? yAlloc : yLinear;
  float x = -1.5 + ghost * 0.34 + sin(ph * TAU) * 0.35;
  float3 center = float3(x, y, 0.0);
  if (along > 0.85) center.y = 0.28;
  float shade = 1.0 - ghost / 10.0;
  float pscale = ghost < 0.5 ? 1.8 : 1.15;
  float3 col = ghost < 0.5 ? float3(0.88, 0.32, 0.26) : float3(0.95, 0.62, 0.35);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
