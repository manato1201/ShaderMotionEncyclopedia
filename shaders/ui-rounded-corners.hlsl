// 角丸UI(SDF)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 角の半径。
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

float RoundedBox(float2 p, float2 halfSize, float radius)
{
    float2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = (i.uv - 0.5) * float2(1.45, 1.0);
    float radius = lerp(0.0, Extra, EffectOn) * (0.85 + 0.15 * sin(TimeSec / 8.0 * 6.28318530718));
    float d = RoundedBox(p, float2(0.70, 0.48), max(radius, 0.001));
    float aa = 0.004;
    float mask = 1.0 - smoothstep(-aa, aa, d);
    if (mask < 0.01 && d > 0.09) discard;
    float3 ui = SceneTex.SampleLevel(LinearClamp, clamp((p / float2(1.40, 0.96)) + 0.5, 0.001, 0.999), 0).rgb;
    float border = (1.0 - smoothstep(0.0, 0.008, abs(d + 0.004))) * EffectOn;
    ui = lerp(ui, float3(0.45, 0.75, 0.95), border * 0.85);
    float shadow = (1.0 - smoothstep(0.0, 0.09, RoundedBox(p - float2(0.0, -0.035), float2(0.70, 0.48), max(radius, 0.001)))) * 0.45 * EffectOn;
    float3 col = lerp(float3(0.02, 0.02, 0.04), ui, mask);
    float alpha = max(mask, shadow) * clamp(Amount, 0.0, 1.0);
    if (alpha < 0.01) discard;
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), alpha);
}
