// 深度フォグ(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 深度を線形の深度へ直し、指数で霧の色へ寄せる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Near;
    float Far;
    float Density;
    float On;
    float3 FogColor;
    float _pad;
};

Texture2D SceneTex : register(t0);
Texture2D DepthTex : register(t1);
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

float LinearDepth(float2 uv)
{
    float d = DepthTex.Sample(SceneSampler, uv).x;
    float z = d * 2.0 - 1.0;
    return 2.0 * Near * Far / (Far + Near - z * (Far - Near));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = SceneTex.Sample(SceneSampler, i.uv).rgb;
    float dist = LinearDepth(i.uv);
    float fog = saturate(1.0 - exp(-Density * dist));
    return float4(lerp(col, lerp(col, FogColor, fog), On), 1.0);
}
