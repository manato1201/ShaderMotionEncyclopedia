// かかとからつま先への転がり(HLSL / Shader Model 6.0)
// 接地点がかかと→足裏→つま先へ移り、足は接地点を支点に転がる。
// 傾きは+24°から-36°へ、接地点は滑らない。
// On = 1 が技法側、0 が比較側(足裏全体が平らに着く)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Stride;  // 歩幅 (既定 1.5)
    float Count;  // 既定 48
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float stance = ph < 0.62 ? ph / 0.62 : 0.0;
  float swing = ph >= 0.62 ? (ph - 0.62) / 0.38 : 0.0;
  float pitch = On > 0.5 ? (24.0 - 60.0 * stance) * 0.01745329 : 0.0;
  pitch += sin(swing * 3.14159265) * 0.25;
  float rootX = -Stride * 0.5 + Stride * (ph < 0.62 ? stance * 0.62 : 0.62 + swing * 0.38);
  float lift = sin(swing * 3.14159265) * 0.34;
  float2 pos = float2(0.0, 0.0);
  float isContact = 0.0;
  if (u > 0.96) {
    pos = float2(rootX + (stance - 0.5) * 0.78, 0.03);
    isContact = 1.0;
  } else if (u < 0.62) {
    float s = u / 0.62;
    float2 local = float2((s - 0.5) * 0.78, 0.07 + sin(s * 3.14159265) * 0.05);
    pos = float2(rootX + local.x * cos(pitch) - local.y * sin(pitch), lift + local.x * sin(pitch) + local.y * cos(pitch));
  } else {
    float s = (u - 0.62) / 0.34;
    float2 ankleLocal = float2(-0.22, 0.13);
    float2 ankle = float2(rootX + ankleLocal.x * cos(pitch) - ankleLocal.y * sin(pitch),
                      lift + ankleLocal.x * sin(pitch) + ankleLocal.y * cos(pitch));
    pos = ankle + float2(sin(s * 0.5) * 0.3, s * 1.05);
  }
  float3 center = float3(pos.x, pos.y + 0.25, 0.0);
  float shade = u;
  float pscale = isContact > 0.5 ? 1.6 : 1.0;
  float3 col = isContact > 0.5 ? float3(0.95, 0.76, 0.30) : (u < 0.62 ? float3(0.70, 0.23, 0.18) : float3(0.23, 0.43, 0.65));
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
