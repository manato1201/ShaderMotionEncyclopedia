// UIキラッと光る(シャインスイープ)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 帯の速さ。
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
    float4 banner = SceneTex.SampleLevel(LinearClamp, i.uv, 0);
    float3 col = banner.rgb;
    float alpha = banner.a;
    if (EffectOn > 0.5)
    {
        float cycle = frac(TimeSec / 6.0 * Extra);
        float center = lerp(-0.35, 1.55, clamp(cycle / 0.45, 0.0, 1.0));
        float diag = i.uv.x + i.uv.y * 0.35;
        float band = exp(-pow((diag - center) / 0.11, 2.0));
        float core = exp(-pow((diag - center) / 0.035, 2.0));
        col += (float3(1.0, 0.97, 0.88) * band * 0.30 + float3(1.0, 1.0, 1.0) * core * 0.28) * Amount;
        float2 cell = floor(i.uv * float2(90.0, 60.0));
        float h = Hash21(cell);
        float2 q = frac(i.uv * float2(90.0, 60.0)) - 0.5;
        float star = pow(max(0.0, 1.0 - length(q) * 2.6), 3.0) * step(0.93, h) * band;
        col += float3(1.0, 0.95, 0.75) * star * 1.4 * Amount;
    }
    if (alpha < 0.01) discard;
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), alpha);
}
