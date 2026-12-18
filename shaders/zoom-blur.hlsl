// ズームブラー(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 各画素から中心へ向かう線分上の 24 点を平均し、放射状に伸ばす。
// On = 0 では元の絵そのまま。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 WorldViewProj;
    float2   Center;     // ズームの中心(uv)
    float    Strength;   // ぼかしの長さ
    float    On;
};

Texture2D SceneTex : register(t0);
SamplerState LinearSampler : register(s0);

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
    float3 c = SceneTex.SampleLevel(LinearSampler, i.uv, 0.0).rgb;
    if (On > 0.5)
    {
        float2 dir = i.uv - Center;
        float3 sum = float3(0.0, 0.0, 0.0);
        const int SAMPLES = 24;
        for (int k = 0; k < SAMPLES; k++)
        {
            float f = float(k) / float(SAMPLES - 1);
            sum += SceneTex.SampleLevel(LinearSampler, i.uv - dir * Strength * f, 0.0).rgb;
        }
        c = sum / float(SAMPLES);
    }
    return float4(c, 1.0);
}
