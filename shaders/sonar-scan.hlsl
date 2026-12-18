// ソナースキャン(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 掃引の速さ。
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

float Hash11(float n) { return frac(sin(n * 127.1 + 311.7) * 43758.5453); }

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = i.uv - 0.5;
    float r = length(p) * 2.0;
    float3 terrain = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    float lum = Luma(terrain);
    float3 col = float3(0.01, 0.05, 0.04) + float3(0.05, 0.35, 0.22) * lum * 0.35;
    if (EffectOn > 0.5)
    {
        float ang = atan2(p.y, p.x) / 6.28318530718 + 0.5;
        float sweep = frac(TimeSec / 8.0 * Extra);
        float age = frac(sweep - ang);
        float afterglow = exp(-age * 3.2);
        col += float3(0.15, 0.95, 0.55) * lum * afterglow * 0.85 * Amount;
        for (int k = 0; k < 4; k++)
        {
            float fk = float(k);
            float2 tp = float2(Hash11(fk + 3.0), Hash11(fk + 41.0)) - 0.5;
            tp *= 0.72;
            float d = length(p - tp);
            float tang = atan2(tp.y, tp.x) / 6.28318530718 + 0.5;
            float tage = frac(sweep - tang);
            float blip = exp(-pow(d / 0.018, 2.0)) + exp(-pow(d / 0.05, 2.0)) * 0.35;
            col += float3(0.6, 1.0, 0.75) * blip * exp(-tage * 2.6) * 1.6 * Amount;
        }
        float fan = exp(-age * 14.0);
        col += float3(0.2, 0.9, 0.5) * fan * 0.35;
        float tip = 1.0 - smoothstep(0.0, 0.006, age);
        col += float3(0.7, 1.0, 0.8) * tip * 0.8;
    }
    float rings = 1.0 - smoothstep(0.0, 0.012, abs(frac(r * 5.0) - 0.5) / 5.0);
    float ang2 = atan2(p.y, p.x);
    float ticks = (1.0 - smoothstep(0.0, 0.02, abs(sin(ang2 * 12.0)) * r))
        * smoothstep(0.86, 0.9, r) * (1.0 - smoothstep(0.96, 1.0, r));
    col += float3(0.1, 0.55, 0.35) * (rings * 0.35 + ticks * 0.7);
    col *= 1.0 - smoothstep(0.98, 1.0, r);
    col += float3(0.05, 0.4, 0.28) * (1.0 - smoothstep(0.0, 0.015, abs(r - 0.99)));
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
