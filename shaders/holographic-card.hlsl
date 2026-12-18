// キラカード(ホログラム箔)(HLSL / Shader Model 6.0)
// GLSL 版と同じ箔の計算。絵のテクスチャは省略し、箔の色と量を返す形にした。
// Extra = きらめきの強さ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ObjParams : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CamPos;
    float TimeSec;
    float Amount;
    float EffectOn;
    float Extra;
    float _pad0;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};
struct VSOut
{
    float4 pos     : SV_Position;
    float3 posW    : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float2 uv      : TEXCOORD2;
};

VSOut VSMain(VSIn i)
{
    VSOut o;
    float4 w = mul(World, float4(i.pos, 1.0));
    o.posW = w.xyz;
    o.normalW = normalize(mul((float3x3)World, i.normal));
    o.uv = i.uv;
    o.pos = mul(ViewProj, w);
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Luma(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float3 Rainbow(float h)
{
    return 0.5 + 0.5 * cos(6.28318530718 * (h + float3(0.0, 0.33, 0.67)));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 art = float3(0.35, 0.3, 0.45);
    float3 col = art;
    if (EffectOn > 0.5)
    {
        float3 N = normalize(i.normalW);
        float3 V = normalize(CamPos - i.posW);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float lum = Luma(art);
        float2 edge = min(i.uv, 1.0 - i.uv);
        float frame = 1.0 - smoothstep(0.015, 0.05, min(edge.x, edge.y));
        float mask = clamp(0.25 + lum * 0.75 + frame * 0.6, 0.0, 1.0);
        float hue = (1.0 - ndv) * 1.6 + (i.uv.x * 0.7 + i.uv.y * 0.9) * 1.4 + TimeSec / 8.0 * 0.35;
        float3 foil = Rainbow(hue);
        float band = 0.55 + 0.45 * sin(6.28318530718 * ((i.uv.x + i.uv.y) * 1.5 - (1.0 - ndv) * 2.2));
        col = lerp(col, foil, mask * band * 0.42 * Amount);
        col += foil * mask * pow(1.0 - ndv, 2.0) * 0.35 * Amount;
        float2 cell = floor(i.uv * float2(220.0, 308.0));
        float h = Hash21(cell);
        float twinkle = pow(max(0.0, sin(6.28318530718 * (h + (1.0 - ndv) * 1.8 + TimeSec / 8.0))), 24.0);
        col += float3(1.0, 0.98, 0.92) * twinkle * mask * Extra;
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
