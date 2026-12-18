// 選択範囲の破線(マーチングアンツ)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。絵は表示色。全画面の三角形で描く想定。Extra = 破線の細かさ。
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

float RectDist(float2 p, float2 halfSize)
{
    float2 q = abs(p) - halfSize;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float2 center = float2(0.52, 0.54);
        float2 halfSize = float2(0.30, 0.27) * (1.0 + 0.05 * sin(TimeSec / 6.0 * 6.28318530718));
        float2 p = (i.uv - center) * float2(1.6, 1.0);
        float2 hs = halfSize * float2(1.6, 1.0);
        float d = RectDist(p, hs);
        col *= lerp(1.0, 0.62, smoothstep(0.0, 0.01, d) * Amount);
        float2 ap = abs(p);
        float along = ap.x / max(hs.x, 0.001) > ap.y / max(hs.y, 0.001)
            ? (p.y > 0.0 ? p.x : -p.x) + hs.x
            : (p.x > 0.0 ? -p.y : p.y) + hs.y + hs.x * 2.0;
        float phase = frac(along * Extra - TimeSec / 6.0 * 4.0);
        float dash = step(0.5, phase);
        float band = 1.0 - smoothstep(0.004, 0.008, abs(d));
        col = lerp(col, float3(dash, dash, dash), band);
        float handle = 0.0;
        float handleIn = 0.0;
        for (int k = 0; k < 8; k++)
        {
            float fk = float(k);
            float2 hp = float2(fmod(fk, 3.0) - 1.0, floor(fk / 3.0) - 1.0);
            if (k == 4) hp = float2(1.0, 0.0);
            if (k > 4) hp = float2(fmod(fk, 3.0) - 1.0, 1.0);
            float2 hd = abs(p - hp * hs);
            handle = max(handle, step(max(hd.x, hd.y), 0.016));
            handleIn = max(handleIn, step(max(hd.x, hd.y), 0.010));
        }
        col = lerp(col, float3(0.08, 0.08, 0.08), handle);
        col = lerp(col, float3(1.0, 1.0, 1.0), handleIn);
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
