// アスキーアート(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 横のセル数。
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

float SegDist(float2 p, float2 a, float2 b)
{
    float2 pa = p - a;
    float2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(pa - ba * h);
}
float Glyph(float level, float2 q)
{
    float w = 0.11;
    if (level < 0.5) return 0.0;
    if (level < 1.5) return 1.0 - smoothstep(0.07, 0.11, length(q));
    if (level < 2.5) return 1.0 - smoothstep(w, w + 0.04, SegDist(q, float2(0.0, -0.34), float2(0.0, 0.34)));
    if (level < 3.5)
    {
        float d = min(SegDist(q, float2(0.0, -0.36), float2(0.0, 0.36)),
                      SegDist(q, float2(-0.32, 0.0), float2(0.32, 0.0)));
        return 1.0 - smoothstep(w, w + 0.04, d);
    }
    if (level < 4.5)
    {
        float d = min(min(SegDist(q, float2(-0.16, -0.38), float2(-0.16, 0.38)),
                          SegDist(q, float2(0.16, -0.38), float2(0.16, 0.38))),
                      min(SegDist(q, float2(-0.36, -0.15), float2(0.36, -0.15)),
                          SegDist(q, float2(-0.36, 0.15), float2(0.36, 0.15))));
        return 1.0 - smoothstep(w * 0.85, w * 0.85 + 0.04, d);
    }
    float ring = abs(length(q * float2(1.0, 1.15)) - 0.30);
    float core = length(q) - 0.10;
    return 1.0 - smoothstep(w, w + 0.04, min(ring, core));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float2 grid = float2(Extra, Extra / 1.6);
        float2 cell = floor(i.uv * grid);
        float2 center = (cell + 0.5) / grid;
        float3 cellCol = SceneTex.SampleLevel(LinearClamp, center, 2).rgb;
        float lum = Luma(cellCol);
        float scan = exp(-pow((i.uv.x - frac(TimeSec / 8.0) * 1.3 + 0.15) / 0.09, 2.0)) * 0.18;
        float level = floor(clamp(pow(lum, 0.62) + scan, 0.0, 0.999) * 6.0);
        float2 q = frac(i.uv * grid) - 0.5;
        float ink = Glyph(level, q);
        float3 paper = float3(0.035, 0.045, 0.06);
        float3 inkCol = clamp(cellCol * 1.15 + 0.04, 0.0, 1.0);
        col = lerp(paper, inkCol, ink * clamp(Amount, 0.0, 1.0));
        col += inkCol * scan * ink * 0.6;
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
