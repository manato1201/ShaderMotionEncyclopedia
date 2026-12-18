// 集中線(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形(SV_VertexID から作る)で描く想定。
// Extra = 角度の区画数。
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
        float2 p = (i.uv - float2(0.5, 0.52)) * float2(1.6, 1.0);
        float r = length(p);
        float ang = atan2(p.y, p.x) / 6.28318530718 + 0.5;
        float sector = floor(ang * Extra);
        float fracA = frac(ang * Extra) - 0.5;
        float h1 = frac(sin(sector * 127.1 + 311.7) * 43758.5453);
        float h2 = frac(sin((sector + 57.0) * 127.1 + 311.7) * 43758.5453);
        float h3 = frac(sin((sector + 131.0) * 127.1 + 311.7) * 43758.5453);
        float flow = frac(TimeSec / 6.0 * 3.0 + h2);
        float inner = lerp(0.34, 0.15, flow) + h1 * 0.10;
        float outer = 0.95 + h3 * 0.25;
        float width = (0.10 + h3 * 0.22) * Amount;
        float lineMask = (1.0 - smoothstep(width, width + 0.06, abs(fracA)))
            * smoothstep(inner, inner + 0.03, r)
            * (1.0 - smoothstep(outer - 0.05, outer, r))
            * step(0.18, h1);
        float edge = (1.0 - smoothstep(width + 0.05, width + 0.11, abs(fracA)))
            * smoothstep(inner, inner + 0.03, r) * step(0.18, h1);
        col = lerp(col, float3(0.96, 0.97, 1.0), clamp(edge - lineMask, 0.0, 1.0) * 0.55);
        col = lerp(col, float3(0.03, 0.03, 0.07), clamp(lineMask, 0.0, 1.0) * 0.92);
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
