// 暗視(ナイトビジョン)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 増幅。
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
    float3 col = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float lum = Luma(col);
        float amp = 1.0 - exp(-lum * Extra * Amount);
        float halo = Luma(SceneTex.SampleLevel(LinearClamp, i.uv, 4).rgb);
        amp += pow(halo, 2.0) * 0.55;
        float frame = floor(TimeSec * 24.0);
        float grain = Hash21(floor(i.uv * float2(720.0, 450.0)) + frame * 17.0) - 0.5;
        amp += grain * 0.11;
        float3 green = lerp(float3(0.01, 0.05, 0.02), float3(0.35, 1.0, 0.45), clamp(amp, 0.0, 1.0));
        green = lerp(green, float3(0.9, 1.0, 0.92), smoothstep(0.92, 1.25, amp));
        float2 p = (i.uv - 0.5) * float2(1.6, 1.0);
        float r = length(p) * 2.0;
        green *= 1.0 - smoothstep(0.55, 1.05, r) * 0.55;
        green *= 1.0 - smoothstep(0.94, 1.0, r);
        green += float3(0.1, 0.5, 0.2) * (1.0 - smoothstep(0.0, 0.02, abs(r - 0.97))) * 0.6;
        col = green;
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
