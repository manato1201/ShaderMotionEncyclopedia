// ポスタライズ(階調を減らす)(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 色を段数へ丸める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Steps;
    float On;
    float2 _pad;
};

Texture2D SceneTex : register(t0);
SamplerState SceneSampler : register(s0);

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    o.uv = float2((id << 1) & 2, id & 2);
    o.pos = float4(o.uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = SceneTex.Sample(SceneSampler, i.uv).rgb;
    float n = max(Steps - 1.0, 1.0);
    float3 stepped = floor(col * n + 0.5) / n;
    return float4(lerp(col, stepped, On), 1.0);
}
