// スプライトアウトライン(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 縁の太さ。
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
    float4 sprite = SceneTex.SampleLevel(LinearClamp, i.uv, 0);
    float3 col = sprite.rgb;
    float alpha = sprite.a;
    if (EffectOn > 0.5)
    {
        float2 texel = float2(Extra, Extra * 1.25);
        float nearA = 0.0;
        float farA = 0.0;
        for (int k = 0; k < 8; k++)
        {
            float a = float(k) / 8.0 * 6.28318530718;
            float2 dir = float2(cos(a), sin(a));
            nearA = max(nearA, SceneTex.SampleLevel(LinearClamp, i.uv + dir * texel, 0).a);
            farA = max(farA, SceneTex.SampleLevel(LinearClamp, i.uv + dir * texel * 1.9, 0).a);
        }
        float outline = clamp(nearA - alpha, 0.0, 1.0);
        float outer = clamp(farA - max(alpha, outline), 0.0, 1.0);
        float pulse = 0.5 + 0.5 * sin(TimeSec / 6.0 * 6.28318530718);
        float3 edgeCol = lerp(float3(1.0, 0.98, 0.94), float3(0.35, 0.85, 1.0), pulse);
        col = lerp(float3(0.10, 0.08, 0.22), col, alpha);
        col = lerp(edgeCol, col, alpha);
        alpha = max(alpha, max(outline, outer) * clamp(Amount, 0.0, 1.0));
        if (outer > outline && alpha < 0.99) col = lerp(float3(0.10, 0.08, 0.22), col, outline);
    }
    if (alpha < 0.01) discard;
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), alpha);
}
