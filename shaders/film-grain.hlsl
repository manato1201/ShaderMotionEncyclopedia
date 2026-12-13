// フィルムの粒子(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 画素ごとの乱数をコマごとに変えて足し、暗部ほど強くする。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Time;
    float Amount;
    float Fps;
    float On;
    float Loop;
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

float Hash(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = SceneTex.Sample(SceneSampler, i.uv).rgb;
    float frame = fmod(floor(Time * Fps), Fps * Loop);
    float n = Hash(i.uv * float2(1920.0, 1080.0) + frame * 17.17) - 0.5;
    float luma = dot(col, float3(0.2126, 0.7152, 0.0722));
    float dark = 1.0 - saturate(luma);
    col += n * Amount * (0.35 + 0.65 * dark) * On;
    return float4(col, 1.0);
}
