// スケルトンローディングのシマー(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 灰色のバーの上を光の帯が左から右へ流れる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 WorldViewProj;
    float    Time;
    float    Alpha;
    float2   _pad;
    float3   Base;
    float    _pad1;
    float3   Shine;
    float    _pad2;
};

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(WorldViewProj, float4(v.pos, 1.0));
    o.uv = v.uv;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float sweep = frac(Time / 1.2);
    float band = exp(-pow((i.uv.x - sweep) * 3.2, 2.0));
    float3 col = lerp(Base, Shine, band * 0.85);
    return float4(col, Alpha);
}
