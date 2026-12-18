// 万華鏡(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = くさびの枚数。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float TimeSec;
    float Amount;
    float EffectOn;
    float Extra;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    float2 uv = float2((id << 1) & 2, id & 2);
    o.pos = float4(uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    o.uv = uv;
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Luma(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = i.uv - 0.5;
    float r = length(p) * 2.0;
    float3 col = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float ang = atan2(p.y, p.x) + TimeSec / 12.0 * 6.28318530718;
        float wedge = 6.28318530718 / max(Extra, 2.0);
        float a = fmod(ang, wedge);
        if (a < 0.0) a += wedge;
        a = abs(a - wedge * 0.5);
        float2 src = float2(0.55, 0.46) + float2(cos(a), sin(a)) * r * 0.42 * Amount;
        col = SceneTex.SampleLevel(LinearClamp, clamp(src, 0.001, 0.999), 0).rgb;
        col *= 1.0 - smoothstep(0.75, 1.0, r) * 0.25;
    }
    col *= 1.0 - smoothstep(0.985, 1.0, r);
    col += float3(0.85, 0.65, 0.3) * (1.0 - smoothstep(0.0, 0.012, abs(r - 0.99))) * 0.8;
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
